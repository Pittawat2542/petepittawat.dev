import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getBlogCoverCssVariables,
  getBlogCoverTheme,
  getBlogOgImagePath,
  getBlogOgManifestKey,
  resolveBlogCoverSpec,
  serializeCssVariables,
} from './index.ts';

test('returns locale-specific OG image paths for the same route slug', () => {
  assert.equal(
    getBlogOgImagePath({ lang: 'en', routeSlug: 'paired-post' }),
    '/og/blog/en/paired-post.png'
  );
  assert.equal(
    getBlogOgImagePath({ lang: 'th', routeSlug: 'paired-post' }),
    '/og/blog/th/paired-post.png'
  );
});

test('uses locale-specific manifest keys so translation pairs do not overwrite each other', () => {
  assert.equal(getBlogOgManifestKey({ lang: 'en', routeSlug: 'paired-post' }), 'en:paired-post');
  assert.equal(getBlogOgManifestKey({ lang: 'th', routeSlug: 'paired-post' }), 'th:paired-post');
  assert.notEqual(
    getBlogOgManifestKey({ lang: 'en', routeSlug: 'paired-post' }),
    getBlogOgManifestKey({ lang: 'th', routeSlug: 'paired-post' })
  );
});

test('resolves the same cover spec deterministically for the same post input', () => {
  const input = {
    title: 'Agentic Workflows in Practice',
    excerpt: 'A field guide to working with tool-using models.',
    lang: 'en' as const,
    routeSlug: 'agentic-workflows',
    tags: ['AI', 'Agents', 'Workflow'],
    pubDate: new Date('2026-01-15T00:00:00.000Z'),
  };

  assert.deepEqual(resolveBlogCoverSpec(input), resolveBlogCoverSpec(input));
});

test('maps known tags to stable themes and unknown tags to the default theme', () => {
  assert.equal(getBlogCoverTheme('Flutter').id, 'flutter');
  assert.equal(getBlogCoverTheme('AI').id, 'ai');
  assert.equal(getBlogCoverTheme('Unmapped Tag').id, 'default');
});

test('deduplicates tags while preserving the first occurrence order', () => {
  const spec = resolveBlogCoverSpec({
    title: 'Deduped tags',
    excerpt: 'Tag cleanup',
    lang: 'en',
    routeSlug: 'deduped-tags',
    tags: ['AI', 'Philosophy', 'ai', 'AI ', 'philosophy'],
    pubDate: new Date('2026-01-15T00:00:00.000Z'),
  });

  assert.deepEqual(spec.tags, ['AI', 'Philosophy']);
  assert.equal(spec.primaryTag, 'AI');
});

test('builds and serializes CSS custom properties for the resolved cover theme', () => {
  const vars = getBlogCoverCssVariables(getBlogCoverTheme('AI'));
  assert.equal(vars['--accent-blog'], '#b38cff');
  assert.match(serializeCssVariables(vars), /--blog-cover-accent:#b38cff/);
});
