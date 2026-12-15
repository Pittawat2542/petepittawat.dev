import assert from 'node:assert/strict';
import test from 'node:test';

import { __testOnly } from './translate-blog-post.mjs';

test('parseArgs ignores a standalone double-dash separator', () => {
  const options = __testOnly.parseArgs(['--', 'src/content/blog/wisdom.mdx', 'en'], {
    defaultModel: 'deepseek-ai/deepseek-v4-pro',
  });

  assert.equal(options.sourcePath, 'src/content/blog/wisdom.mdx');
  assert.equal(options.targetLang, 'en');
});

test('parseArgs rejects unknown flags and missing --model values', () => {
  assert.throws(
    () =>
      __testOnly.parseArgs(['src/content/blog/wisdom.mdx', 'th', '--dryrun'], {
        defaultModel: 'deepseek-ai/deepseek-v4-pro',
      }),
    /Unknown option "--dryrun"/
  );
  assert.throws(
    () =>
      __testOnly.parseArgs(['src/content/blog/wisdom.mdx', 'th', '--model', '--dry-run'], {
        defaultModel: 'deepseek-ai/deepseek-v4-pro',
      }),
    /Expected a model name/
  );
});

test('resolveApiBaseUrl strips chat completions suffix and preserves base URLs', () => {
  assert.equal(
    __testOnly.resolveApiBaseUrl('https://integrate.api.nvidia.com/v1/chat/completions'),
    'https://integrate.api.nvidia.com/v1'
  );
  assert.equal(
    __testOnly.resolveApiBaseUrl('https://integrate.api.nvidia.com/v1/chat/completions/'),
    'https://integrate.api.nvidia.com/v1'
  );
  assert.equal(
    __testOnly.resolveApiBaseUrl('https://integrate.api.nvidia.com/v1/'),
    'https://integrate.api.nvidia.com/v1'
  );
});

test('collectStreamContent accumulates delta chunks including Thai text and notifies progress', async () => {
  async function* mockStream() {
    yield { choices: [{ delta: { content: 'สวัสดี' } }] };
    yield { choices: [{ delta: {} }] };
    yield { choices: [{ delta: { content: 'โลก' } }] };
  }
  const progress = [];
  const content = await __testOnly.collectStreamContent(mockStream(), value =>
    progress.push(value)
  );
  assert.equal(content, 'สวัสดีโลก');
  assert.deepEqual(progress, ['สวัสดี', 'สวัสดีโลก']);
});

test('skips an existing target file by default outside dry-run mode', () => {
  assert.equal(
    __testOnly.getExistingTargetBehavior({
      dryRun: false,
      overwrite: false,
      targetExists: true,
    }),
    'skip'
  );
});

test('keeps overwrite semantics when target file already exists', () => {
  assert.equal(
    __testOnly.getExistingTargetBehavior({
      dryRun: false,
      overwrite: true,
      targetExists: true,
    }),
    'write'
  );
});

test('does not skip dry-run output when target file already exists', () => {
  assert.equal(
    __testOnly.getExistingTargetBehavior({
      dryRun: true,
      overwrite: false,
      targetExists: true,
    }),
    'write'
  );
});

test('formats nested error causes for terminal output', () => {
  const error = new Error('fetch failed', { cause: { code: 'ENOTFOUND' } });

  assert.equal(__testOnly.formatError(error), 'fetch failed (cause: ENOTFOUND)');
});

test('uses the configured request timeout when provided via env', () => {
  assert.equal(__testOnly.resolveTimeoutMs('900000'), 900000);
});

test('falls back to the default request timeout when env is unset', () => {
  assert.equal(__testOnly.resolveTimeoutMs(undefined), 1800000);
});

test('rejects invalid timeout values from env', () => {
  assert.throws(() => __testOnly.resolveTimeoutMs('abc'), /NVIDIA_NIM_TIMEOUT_MS/);
});

test('formats a readable streaming preview tail', () => {
  const preview = __testOnly.formatStreamingPreview(
    'Prefix words that should fall off once the preview is truncated.\n' +
      'Second line\n\nThird line with extra words for preview visibility.'
  );

  assert.equal(preview, '...Second line Third line with extra words for preview visibility.');
});
