import assert from 'node:assert/strict';
import test from 'node:test';

import { getAllSeries, getSeriesNavigation, type SeriesPost } from './series.ts';

function makePost(id: string, overrides: Partial<SeriesPost['data']> = {}): SeriesPost {
  return {
    id,
    data: {
      seriesSlug: 'llm-systems',
      seriesTitle: 'LLM Systems',
      pubDate: new Date('2026-01-01T00:00:00Z'),
      lang: 'en',
      ...overrides,
    },
  };
}

test('getAllSeries groups by locale + slug and sorts parts by seriesOrder then date', () => {
  const p2 = makePost('p2', { seriesOrder: 2, pubDate: new Date('2026-01-01T00:00:00Z') });
  const p1 = makePost('p1', { seriesOrder: 1, pubDate: new Date('2026-02-01T00:00:00Z') });
  const th1 = makePost('th1', {
    lang: 'th',
    seriesOrder: 1,
    pubDate: new Date('2026-03-01T00:00:00Z'),
  });
  const standalone = makePost('standalone', { seriesSlug: undefined, seriesTitle: undefined });

  const groups = getAllSeries([p2, th1, standalone, p1]);
  assert.equal(groups.length, 2);
  const enGroup = groups.find(g => g.posts[0]?.data.lang === 'en');
  assert.ok(enGroup);
  assert.deepEqual(
    enGroup.posts.map(p => p.id),
    ['p1', 'p2']
  );
  assert.equal(enGroup.totalParts, 2);
  assert.equal(enGroup.updated.toISOString(), '2026-02-01T00:00:00.000Z');
});

test('getSeriesNavigation returns adjacent posts within the same series', () => {
  const p1 = makePost('p1', { seriesOrder: 1 });
  const p2 = makePost('p2', { seriesOrder: 2 });
  const p3 = makePost('p3', { seriesOrder: 3 });
  const standalone = makePost('s1', { seriesSlug: undefined, seriesTitle: undefined });

  assert.equal(getSeriesNavigation([p1, p2, p3, standalone], standalone), null);

  const navMid = getSeriesNavigation([p1, p2, p3], p2);
  assert.ok(navMid);
  assert.equal(navMid.previousPost?.id, 'p1');
  assert.equal(navMid.nextPost?.id, 'p3');

  const navStart = getSeriesNavigation([p1, p2, p3], p1);
  assert.equal(navStart?.previousPost, undefined);
  assert.equal(navStart?.nextPost?.id, 'p2');
});
