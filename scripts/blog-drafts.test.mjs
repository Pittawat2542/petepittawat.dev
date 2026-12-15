import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { blogCardSources } from './asset-manifest.ts';
import { draftPaths } from './blog-drafts.mjs';
import { checkInternalLinks } from './performance/internal-links.mjs';

test('draft routes use the public slug and never supply public card metadata', async t => {
  const root = await mkdtemp(join(tmpdir(), 'draft-posts-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const blog = join(root, 'src/content/blog');
  await mkdir(blog, { recursive: true });
  for (const [lang, slug, draft] of [
    ['en', 'paired', true],
    ['th', 'paired', false],
    ['th', 'solo', true],
  ]) {
    await writeFile(
      join(blog, slug + '-' + lang + '.mdx'),
      `---
title: Article
pubDate: 2026-01-01
slug: ${slug}-${lang}
translationId: ${slug}
routeSlug: ${slug}
lang: ${lang}
coverImage: cover.png
draft: ${draft}
tags: [${draft ? 'Private' : 'Public'}]
---
`
    );
  }
  assert.deepEqual(await draftPaths(blog), new Set(['/blog/paired/', '/th/blog/solo/']));
  const cards = await blogCardSources(root);
  assert.deepEqual(
    cards.map(card => card.tags),
    [['Public']]
  );
});

test('a draft can link to itself but a published page cannot link to a draft', async t => {
  const root = await mkdtemp(join(tmpdir(), 'draft-links-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const drafts = new Set(['/blog/preview/']);
  await mkdir(join(root, 'blog/preview'), { recursive: true });
  await writeFile(
    join(root, 'blog/preview/index.html'),
    '<link rel="canonical" href="/blog/preview/">'
  );
  await checkInternalLinks(root, drafts);
  for (const url of [
    '/blog/preview?x=1',
    'https://petepittawat.dev/blog/preview/#intro',
    '/blog/preview/index.html',
  ]) {
    await writeFile(join(root, 'index.html'), `<a href="${url}">Preview</a>`);
    await assert.rejects(checkInternalLinks(root, drafts), /links to draft/);
  }
});
