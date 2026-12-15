import assert from 'node:assert/strict';
import test from 'node:test';

import { pageOgEntries, pageOgImagePath } from './page-og.ts';

test('pageOgImagePath maps known pages, tag pages, and fallbacks accurately', () => {
  assert.equal(pageOgImagePath('/about/'), '/og/pages/about.png');
  assert.equal(pageOgImagePath('/404.html'), '/og/pages/404.png');
  assert.equal(pageOgImagePath('/tags/ai/'), '/og/pages/tags/ai.png');
  assert.equal(pageOgImagePath('/'), '/home-og-image.jpeg');
  assert.equal(pageOgImagePath('/unknown/route/'), '/home-og-image.jpeg');
});

test('pageOgEntries appends deduplicated tag routes after fixed pages', () => {
  const entries = pageOgEntries(['AI', 'Machine Learning']);
  const keys = entries.map(([route]) => route);
  assert.ok(keys.includes('about'));
  assert.ok(keys.includes('tags/ai'));
  assert.ok(keys.includes('tags/machine-learning'));
  assert.equal(entries.find(([route]) => route === 'tags/ai')?.[1], '#AI');
});
