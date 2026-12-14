import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';

const root = new URL('../../', import.meta.url).pathname;

function runtimeFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    // Content illustrations and generated artwork have their own fixed canvas scale.
    if (entry.isDirectory()) {
      return ['src/content', 'src/assets'].includes(relative(root, path)) ? [] : runtimeFiles(path);
    }
    return /\.(astro|css|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const roles = new Set(
  [...readFileSync(join(root, 'src/styles/tokens.css'), 'utf8').matchAll(/(--type-[\w-]+):/g)].map(
    m => m[1]
  )
);
roles.add('--editorial-display');
function violationsFor(source: string) {
  const errors: string[] = [];
  for (const match of source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/(?:^|[\s;{])(?:font-size|fontSize|font)\s*:\s*([^;}\n]+)/gm)) {
    const value = (match[1] ?? '').trim().replace(/^['"`]|['"`],?$/g, '');
    if (value === 'inherit' || /^(?:\d+ )?\d*\.?\d+em(?:\/|$)/.test(value)) continue;
    const tokens = [...value.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]);
    if (
      !tokens.some(t => roles.has(t)) ||
      /var\([^)]*,\s*[\d.]|(?:^|\s)\d*\.?\d+(?:px|rem)\b/.test(
        value.replace(/(?:min|max|clamp)\(.*\)/g, '')
      )
    )
      errors.push(value);
  }
  if (/(?:^|[\s:'"`])(?:[\w-]+:)*text-\[\d/.test(source)) errors.push('arbitrary text size');
  return errors;
}
test('type policy covers shorthands, fallback values, style objects and content components', () => {
  for (const sample of [
    'font: 600 1rem/1.3 sans-serif',
    'font-size: var(--type-meta, 14px)',
    'font-size: var(--custom)',
    'style={{fontSize: 16}}',
  ])
    assert.equal(violationsFor(sample).length, 1, sample);
  assert.ok(
    runtimeFiles(join(root, 'src')).some(path => path.endsWith('/components/content/Latex.astro'))
  );
});
test('runtime typography uses the shared scale instead of independent font sizes', () => {
  const violations = runtimeFiles(join(root, 'src')).flatMap(path =>
    violationsFor(readFileSync(path, 'utf8')).map(issue => relative(root, path) + ': ' + issue)
  );
  assert.deepEqual(violations, [], `Use a semantic --type-* token:\n${violations.join('\n')}`);
});
