import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTagSlugMap } from './slug.ts';
import { buildSeriesIndex } from './listing.ts';
import { collectionMetadata } from './collection-listing.ts';
test('tag paths reject ambiguity without changing existing slugs', () => {
  assert.equal(createTagSlugMap(['AI'])['ai'], 'AI');
  assert.throws(() => createTagSlugMap(['ไทย']));
  assert.throws(() => createTagSlugMap(['A B', 'A-B']));
});
test('numbered entries precede missing numbers regardless of publication date', () => {
  const index = buildSeriesIndex([
    { id: 'a', data: { seriesSlug: 's', seriesTitle: 'S', pubDate: new Date(0) } },
    { id: 'b', data: { seriesSlug: 's', seriesTitle: 'S', seriesOrder: 7, pubDate: new Date(1) } },
  ]);
  assert.equal(index.get('b')?.partNumber, 1);
  assert.equal(index.get('a')?.partNumber, 2);
});
test('talk destinations use UTC at year boundaries', () => {
  const meta = collectionMetadata({
    kind: 'talks',
    item: {
      date: new Date('2026-01-01T01:00:00+08:00'),
      title: 'Demo',
      tags: [],
      audienceUrl: null,
      audience: 'public',
      mode: 'online',
      resources: [],
    },
  });
  assert.equal(meta.id, 'talk-demo-2025');
});
