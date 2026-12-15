#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { parseArgs as parseCliArgs } from 'node:util';
import OpenAI from 'openai';

import {
  buildTargetMdx,
  buildNimChatPayload,
  buildTranslationPrompt,
  deriveTranslationPlan,
  loadProjectEnv,
  parseNimChatCompletion,
} from './translate-blog-post-lib.mjs';

const DEFAULT_MODEL = 'deepseek-ai/deepseek-v4-pro';
const DEFAULT_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_REQUEST_TIMEOUT_MS = 1800000;
const SCRIPT_PATH = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(SCRIPT_PATH);
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

async function main() {
  loadProjectEnv(REPO_ROOT);

  const options = parseArgs(process.argv.slice(2), {
    defaultModel: process.env.NVIDIA_NIM_MODEL || DEFAULT_MODEL,
  });
  if (options.help) {
    printHelp();
    return;
  }

  const apiKey = process.env.NVIDIA_NIM_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing NVIDIA_NIM_API_KEY. Export it before running this script.');
  }

  const sourcePath = path.resolve(REPO_ROOT, options.sourcePath);
  reportProgress(`Source ${path.relative(REPO_ROOT, sourcePath)}`);
  const sourceMdx = await fs.readFile(sourcePath, 'utf8');
  const plan = deriveTranslationPlan({
    repoRoot: REPO_ROOT,
    sourcePath,
    sourceMdx,
    targetLang: options.targetLang,
  });
  reportProgress(`Target ${path.relative(REPO_ROOT, plan.targetPath)}`);

  const targetExists = await fileExists(plan.targetPath);
  if (
    getExistingTargetBehavior({
      dryRun: options.dryRun,
      overwrite: options.overwrite,
      targetExists,
    }) === 'skip'
  ) {
    reportProgress(`Skipping existing translation at ${path.relative(REPO_ROOT, plan.targetPath)}`);
    return;
  }

  const prompt = buildTranslationPrompt({
    sourceLang: plan.sourceLang,
    targetLang: plan.targetLang,
    publicRouteSlug: plan.publicRouteSlug,
    targetInternalSlug: plan.targetInternalSlug,
    translationId: plan.translationId,
    sourceMdx: plan.normalizedSourceMdx,
  });

  reportProgress(
    `Requesting ${plan.sourceLang}->${plan.targetLang} translation via ${options.model}`
  );
  const translation = await requestTranslation({
    apiKey,
    apiUrl: process.env.NVIDIA_NIM_API_URL || DEFAULT_API_URL,
    input: prompt.input,
    instructions: prompt.instructions,
    model: options.model,
    timeoutMs: resolveTimeoutMs(process.env.NVIDIA_NIM_TIMEOUT_MS),
  });

  if (/^---\s*$/m.test(translation.bodyMdx.split('\n')[0] || '')) {
    throw new Error('Model returned frontmatter inside bodyMdx. Expected body content only.');
  }

  const targetMdx = buildTargetMdx({
    plan,
    translatedTitle: translation.title,
    translatedLead: translation.lead,
    translatedReason: translation.relatedReason,
    translatedExcerpt: translation.excerpt,
    translatedBodyMdx: translation.bodyMdx,
  });

  if (options.dryRun) {
    printDryRun({
      plan,
      sourceChanged: plan.normalizedSourceMdx !== sourceMdx,
      targetMdx,
    });
    return;
  }

  await fs.mkdir(path.dirname(plan.targetPath), { recursive: true });

  if (plan.normalizedSourceMdx !== sourceMdx) {
    await fs.writeFile(sourcePath, plan.normalizedSourceMdx, 'utf8');
    reportProgress(
      `Updated ${path.relative(REPO_ROOT, sourcePath)} with explicit language metadata`
    );
  }

  await fs.writeFile(plan.targetPath, targetMdx, 'utf8');

  reportProgress(`Wrote ${path.relative(REPO_ROOT, plan.targetPath)}`);
}

function parseArgs(argv, { defaultModel }) {
  if (argv.includes('--help') || argv.includes('-h')) {
    return { help: true };
  }

  let values;
  let positionals;
  try {
    ({ values, positionals } = parseCliArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        'dry-run': { type: 'boolean', default: false },
        overwrite: { type: 'boolean', default: false },
        model: { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }));
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION') {
        const flag = error.message.match(/Unknown option '([^']+)'/)?.[1] ?? '';
        throw new Error(`Unknown option "${flag}". Pass --help to see supported options.`, {
          cause: error,
        });
      }
      if (error.code === 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE') {
        throw new Error('Expected a model name after --model.', { cause: error });
      }
    }
    throw error;
  }

  const model = values.model === undefined ? defaultModel : values.model;
  if (!model || (values.model !== undefined && model.startsWith('-'))) {
    throw new Error('Expected a model name after --model.');
  }

  if (positionals.length < 2) {
    throw new Error('Usage: node scripts/translate-blog-post.mjs <source-path> <target-lang>');
  }

  const [sourcePath, targetLang] = positionals;
  if (!['en', 'th'].includes(targetLang)) {
    throw new Error(`Unsupported target language "${targetLang}". Expected "en" or "th".`);
  }

  return {
    dryRun: Boolean(values['dry-run']),
    help: false,
    model,
    overwrite: Boolean(values.overwrite),
    sourcePath,
    targetLang,
  };
}

function resolveApiBaseUrl(apiUrl) {
  const parsed = new URL(apiUrl);
  parsed.pathname = parsed.pathname.replace(/\/chat\/completions\/?$/, '') || '/';
  return parsed.toString().replace(/\/$/, '');
}

async function collectStreamContent(stream, onProgress) {
  let content = '';
  for await (const chunk of stream) {
    const delta = chunk?.choices?.[0]?.delta?.content ?? chunk?.choices?.[0]?.message?.content;
    if (typeof delta === 'string' && delta.length > 0) {
      content += delta;
      onProgress?.(content);
    }
  }
  return content;
}

async function requestTranslation({ apiKey, apiUrl, input, instructions, model, timeoutMs }) {
  const client = new OpenAI({
    apiKey,
    baseURL: resolveApiBaseUrl(apiUrl),
    timeout: timeoutMs,
    maxRetries: 0,
  });
  const stream = await client.chat.completions.create(
    buildNimChatPayload({ model, instructions, input })
  );
  const content = await collectStreamContent(stream, reportStreamingPreview);

  return parseNimChatCompletion({
    choices: [{ message: { content } }],
  });
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function getExistingTargetBehavior({ dryRun, overwrite, targetExists }) {
  if (!targetExists) return 'write';
  if (overwrite) return 'write';
  if (dryRun) return 'write';
  return 'skip';
}

function reportProgress(message) {
  console.error(`[translate-blog-post] ${message}`);
}

function reportStreamingPreview(content) {
  const preview = formatStreamingPreview(content.slice(-512));
  if (!preview) {
    return;
  }
  reportProgress(`Streaming tail: ${preview}`);
}

function resolveTimeoutMs(rawValue) {
  if (rawValue === undefined || rawValue === '') {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error('NVIDIA_NIM_TIMEOUT_MS must be a positive integer in milliseconds.');
  }

  return parsed;
}

function printDryRun({ plan, sourceChanged, targetMdx }) {
  reportProgress(`Dry run for ${path.relative(REPO_ROOT, plan.targetPath)}`);
  if (sourceChanged) {
    reportProgress(
      `Source normalization would update ${path.relative(REPO_ROOT, plan.sourcePath)} first`
    );
  }
  process.stdout.write(`${targetMdx}\n`);
}

function printHelp() {
  console.log(`Translate a blog post into its English or Thai sibling via NVIDIA NIM.

Usage:
  node scripts/translate-blog-post.mjs <source-path> <target-lang> [--model ${DEFAULT_MODEL}] [--dry-run] [--overwrite]

Examples:
  node scripts/translate-blog-post.mjs src/content/blog/wisdom.mdx th
  node scripts/translate-blog-post.mjs src/content/blog/th/the-silicon-mind.mdx en --model ${DEFAULT_MODEL}

Environment:
  NVIDIA_NIM_API_KEY          Required API key
  NVIDIA_NIM_MODEL            Optional default model override
  NVIDIA_NIM_API_URL          Optional chat completions endpoint override
  NVIDIA_NIM_TIMEOUT_MS       Optional request timeout override in milliseconds (default: 1800000)

Config files:
  .env                        Automatically loaded from the project root if present
  .env.example                Starter template for local configuration

Compatibility:
  OPENAI_API_KEY              Fallback alias for the bearer token, if already set

Behavior:
  Existing target files are skipped by default
  Pass --overwrite to replace an existing translation
`);
}

export const __testOnly = {
  collectStreamContent,
  formatError,
  formatStreamingPreview,
  getExistingTargetBehavior,
  parseArgs,
  resolveApiBaseUrl,
  resolveTimeoutMs,
};

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT_PATH) {
  main().catch(error => {
    console.error(`translate-blog-post failed: ${formatError(error)}`);
    process.exitCode = 1;
  });
}

function formatError(error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!(error instanceof Error) || error.cause === undefined) {
    return message;
  }

  const causeMessage = formatErrorCause(error.cause);
  if (!causeMessage || causeMessage === message) {
    return message;
  }

  return `${message} (cause: ${causeMessage})`;
}

function formatErrorCause(cause) {
  if (cause instanceof Error) {
    return cause.message;
  }

  if (typeof cause === 'string') {
    return cause;
  }

  if (cause && typeof cause === 'object') {
    if ('code' in cause && typeof cause.code === 'string') {
      return cause.code;
    }
    if ('message' in cause && typeof cause.message === 'string') {
      return cause.message;
    }
  }

  return String(cause);
}

function formatStreamingPreview(content) {
  const normalized = content.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return '';
  }

  const maxLength = 80;
  if (normalized.length <= maxLength) {
    return normalized;
  }

  const lines = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  let lineTail = '';

  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const candidate = lineTail ? `${lines[index]} ${lineTail}` : lines[index];
    if (candidate.length > maxLength) {
      break;
    }
    lineTail = candidate;
  }

  if (lineTail) {
    return `...${lineTail}`;
  }

  const words = normalized.split(' ');
  let tail = '';

  for (let index = words.length - 1; index >= 0; index -= 1) {
    const candidate = tail ? `${words[index]} ${tail}` : words[index];
    if (candidate.length > maxLength) {
      break;
    }
    tail = candidate;
  }

  return `...${tail}`;
}
