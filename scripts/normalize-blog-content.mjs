#!/usr/bin/env node

import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const REPO_ROOT = process.cwd();
const BLOG_ROOT = path.join(REPO_ROOT, 'src/content/blog');
import {
  splitFrontmatter,
  readFrontmatterScalar as readScalar,
  setFrontmatterScalar as setScalar,
} from './frontmatter.ts';
async function main() {
  const files = await collectMdxFiles(BLOG_ROOT);

  for (const filePath of files) {
    const source = await fs.readFile(filePath, 'utf8');
    const { frontmatter, body } = splitFrontmatter(source);
    const lang = readScalar(frontmatter, 'lang');
    if (lang !== 'en' && lang !== 'th') {
      throw new Error(`Unsupported or missing lang in ${path.relative(REPO_ROOT, filePath)}`);
    }

    const sourceSlug = readScalar(frontmatter, 'slug');
    if (!sourceSlug) {
      throw new Error(`Missing slug in ${path.relative(REPO_ROOT, filePath)}`);
    }

    const translationId =
      readScalar(frontmatter, 'translationId') ??
      readScalar(frontmatter, 'routeSlug') ??
      stripLangSuffix(sourceSlug);
    const routeSlug = readScalar(frontmatter, 'routeSlug') ?? translationId;
    const internalSlug = `${routeSlug}-${lang}`;
    const targetDir = path.join(BLOG_ROOT, lang);
    const targetPath = path.join(targetDir, `${routeSlug}.mdx`);

    let normalizedFrontmatter = frontmatter;
    normalizedFrontmatter = setScalar(normalizedFrontmatter, 'slug', internalSlug);
    normalizedFrontmatter = setScalar(normalizedFrontmatter, 'routeSlug', routeSlug);
    normalizedFrontmatter = setScalar(normalizedFrontmatter, 'lang', lang);
    normalizedFrontmatter = setScalar(normalizedFrontmatter, 'translationId', translationId);

    const coverImage = readScalar(normalizedFrontmatter, 'coverImage');
    if (coverImage?.startsWith('.')) {
      normalizedFrontmatter = setScalar(
        normalizedFrontmatter,
        'coverImage',
        rewriteRelativePath({
          currentPath: filePath,
          targetPath,
          relativeValue: coverImage,
        })
      );
    }

    let normalizedBody = rewriteImportPaths({
      body,
      currentPath: filePath,
      targetPath,
    });
    normalizedBody = normalizedBody.replace(/^\n+/, '');

    const normalized = `---\n${normalizedFrontmatter.trim()}\n---\n\n${normalizedBody}`;

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetPath, normalized, 'utf8');

    if (filePath !== targetPath) {
      await fs.unlink(filePath);
    }
  }
}

async function collectMdxFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMdxFiles(entryPath)));
    } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
      files.push(entryPath);
    }
  }

  return files.sort();
}

function rewriteImportPaths({ body, currentPath, targetPath }) {
  return body.replace(
    /^import\s+(.+?)\s+from\s+(['"])(\.[^'"]+)\2;?$/gm,
    (full, specifier, quote, relativeValue) => {
      const rewritten = rewriteRelativePath({
        currentPath,
        targetPath,
        relativeValue,
      });
      return `import ${specifier} from ${quote}${rewritten}${quote};`;
    }
  );
}

function rewriteRelativePath({ currentPath, targetPath, relativeValue }) {
  const currentDir = path.dirname(currentPath);
  const targetDir = path.dirname(targetPath);
  const currentResolution = path.resolve(currentDir, relativeValue);
  const legacyRootResolution = path.resolve(BLOG_ROOT, relativeValue.slice(2));
  const absoluteTarget = pathMatches(currentResolution) ? currentResolution : legacyRootResolution;
  let nextRelative = path.relative(targetDir, absoluteTarget).split(path.sep).join('/');
  if (!nextRelative.startsWith('.')) {
    nextRelative = `./${nextRelative}`;
  }
  return nextRelative;
}

function stripLangSuffix(value) {
  return value.replace(/-(en|th)$/, '');
}

function pathMatches(filePath) {
  return existsSync(filePath);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
