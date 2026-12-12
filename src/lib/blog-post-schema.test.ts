import assert from 'node:assert/strict';
import test from 'node:test';

import { computeBlogPostMetadata, generateBlogPostSchema } from './blog-post-schema.ts';

test('article author identity uses the public profiles and configured Twitter handle', () => {
  const site = new URL('https://petepittawat.dev');
  const schema = generateBlogPostSchema({
    ...computeBlogPostMetadata({ site, slug: 'post', twitterHandle: '@example' }),
    siteUrl: site.href,
    title: 'A post',
    excerpt: 'An excerpt',
    pubDate: new Date('2026-05-03'),
  });
  assert.equal(schema.author.url, 'https://petepittawat.dev/about');
  assert.ok(schema.author.sameAs.includes('https://github.com/Pittawat2542'));
  assert.ok(schema.author.sameAs.includes('https://www.linkedin.com/in/pittawat-tav/'));
  assert.ok(schema.author.sameAs.includes('https://twitter.com/example'));
  assert.ok(!schema.author.sameAs.includes(schema.author.url));
});

test('computes locale-specific OG fallback image URLs for English blog posts', () => {
  const metadata = computeBlogPostMetadata({
    slug: 'agentic-workflows',
    lang: 'en',
    tags: ['AI'],
    site: new URL('https://petepittawat.dev'),
  });

  assert.equal(metadata.imageUrl, 'https://petepittawat.dev/og/blog/en/agentic-workflows.png');
});

test('computes locale-specific OG fallback image URLs for Thai blog posts', () => {
  const metadata = computeBlogPostMetadata({
    slug: 'agentic-workflows',
    lang: 'th',
    tags: ['AI'],
    site: new URL('https://petepittawat.dev'),
  });

  assert.equal(metadata.imageUrl, 'https://petepittawat.dev/og/blog/th/agentic-workflows.png');
});
