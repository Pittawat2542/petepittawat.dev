import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const source = (file: string) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
test('search data and author metadata stay independent of UI modules', () => {
  for (const file of [
    'lib/search-contract.ts',
    'pages/search.json.ts',
    'lib/search-page-items.ts',
    'lib/blog-post-schema.ts',
    'scripts/search-data.ts',
  ])
    assert.doesNotMatch(source(file), /from ['"][^'"]*components\//, file);
});
test('the landscape and reading column leave child appearance with their owners', () => {
  assert.doesNotMatch(
    source('styles/components/summit.css'),
    /\.(?:blog-card|media-card|profiles|works|entry)\b/
  );
  assert.doesNotMatch(
    source('components/layout/blog-post/ArticleReading.astro'),
    /:global\(\.(?:toc-link|article-body\.large)/
  );
});
