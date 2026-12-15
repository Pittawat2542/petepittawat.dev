import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { root, runtimeFiles } from './runtime-files.ts';

const sources = runtimeFiles(join(root, 'src')).map(file => ({
  path: relative(root, file),
  source: readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''),
}));
const defined = new Set(
  sources.flatMap(({ source }) => Array.from(source.matchAll(/(--[\w-]+)\s*:/g), m => m[1]))
);
function violations(source: string, art = false) {
  const errors: string[] = [];
  for (const [, name = ''] of source.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (
      /^--(?:white$|caption$|black(?:-nav)?$|brand-(?:light-|dark-|selection|on-selection)|(?:error|warning|success)-text$)/.test(
        name
      ) ||
      (/^--(?:brand|color|surface|text|shadow|fill|border|pittawat|tint|scrim|highlight|icon)-/.test(
        name
      ) &&
        !defined.has(name))
    )
      errors.push(name);
  }
  if (
    /(?:^|[\s:'"`])(?:text|bg|fill|stroke|border|outline|ring|from|via|to)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)\b/m.test(
      source
    )
  )
    errors.push('palette utility');
  // Only artwork can carry its own palette. Masks encode coverage, and tag
  // hues come from content. Check token references even in these files.
  if (!art) {
    const ui = source
      .replace(/(?:-webkit-)?mask(?:-image)?\s*:[^;{}]+;/g, '')
      .replace(/oklch\([^()]*var\(--tag-hue\)/g, '');
    if (
      /(?:color|background|stroke|fill|border(?:-color)?)\s*:\s*['"]?(?:white|black|red|green|blue|gray|grey|orange|purple|yellow|pink)\b/i.test(
        ui
      )
    )
      errors.push('named color');
    for (const [literal] of ui.matchAll(
      /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\bcolor\(\s*(?:srgb|display-p3)\s+[\d.]|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(\s*(?!from\b|var\()(?=[\d.])/gi
    ))
      errors.push(literal);
  }
  return errors;
}
test('reject palette utilities, inline literals, raw fallbacks, palette bypasses and unknown roles', () => {
  for (const bad of [
    'hover:bg-blue-500',
    'color: white',
    'background:color(display-p3 0.8 0 0)',
    'color:var(--caption)',
    'style={{color:"#123"}}',
    'border:var(--border-default, rgb(1 2 3))',
    'color:var(--brand-dark-ink)',
    'var(--surface-typo)',
    'var(--white)',
  ])
    assert.ok(violations(bad).length, bad);
  assert.deepEqual(
    violations(
      'mask-image:linear-gradient(#fff, transparent);color:var(--text-primary);background:rgb(var(--shadow-ink) / 20%);'
    ),
    []
  );
});
test('runtime UI consumes shared color roles', () => {
  const errors = sources.flatMap(({ path, source }) => {
    if (['src/styles/brand.css', 'src/styles/tokens.css'].includes(path)) return [];
    const art = [
      'src/components/layout/core/Footer.astro',
      'src/components/sections/hero/HeroPortrait.astro',
      'src/styles/components/summit.css',
      'src/styles/components/listing-horizon.css',
    ].includes(path);
    return [...new Set(violations(source, art))].map(issue => path + ' ' + issue);
  });
  assert.deepEqual(errors, []);
});
