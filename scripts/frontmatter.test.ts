import assert from 'node:assert/strict';
import test from 'node:test';
import { readArticle } from './frontmatter.ts';
import { extractBlogFrontmatter } from './asset-manifest.ts';
test('structured article metadata preserves punctuation, nested copy, dates and body', () => {
  const mdx =
    '---\ntitle: "One, two"\ntags:\n  - "One, two"\n  - AI\nrelated:\n    translationId: a\n    reason: "A: B"\npubDate: 2026-01-01\n---\nBody';
  const { data, body } = readArticle(mdx);
  assert.deepEqual(data['tags'], ['One, two', 'AI']);
  assert.equal(data['pubDate'], '2026-01-01');
  assert.deepEqual(data['related'], { translationId: 'a', reason: 'A: B' });
  assert.equal(body, 'Body');
  assert.equal(extractBlogFrontmatter(mdx), undefined);
});
