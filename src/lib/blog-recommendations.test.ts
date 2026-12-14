import assert from 'node:assert/strict';
import test from 'node:test';

import { getSuggestedReading } from './blog-recommendations.ts';

interface TestPost {
  id: string;
  data: {
    slug: string;
    related?: { translationId: string; reason: string };
    translationId?: string;
    externalUrl?: string;
    title: string;
    excerpt: string;
    tags: string[];
    pubDate: Date;
    seriesSlug?: string;
    seriesTitle?: string;
    seriesOrder?: number;
  };
}

const createPost = (id: string, overrides: Partial<TestPost['data']> = {}): TestPost => ({
  id,
  data: {
    slug: id,
    title: `Post ${id}`,
    excerpt: `Excerpt ${id}`,
    tags: ['General'],
    pubDate: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  },
});

test('returns the next post in a series first and avoids duplicates in fallback matches', () => {
  const current = createPost('series-1', {
    tags: ['AI', 'Tutorial'],
    seriesSlug: 'ai-series',
    seriesTitle: 'AI Series',
    seriesOrder: 1,
    pubDate: new Date('2026-01-10T00:00:00.000Z'),
  });
  const nextInSeries = createPost('series-2', {
    tags: ['AI', 'Tutorial'],
    seriesSlug: 'ai-series',
    seriesTitle: 'AI Series',
    seriesOrder: 2,
    pubDate: new Date('2026-01-12T00:00:00.000Z'),
  });
  const strongerTopicMatch = createPost('topic-strong', {
    tags: ['AI', 'Tutorial', 'MCP'],
    pubDate: new Date('2026-01-15T00:00:00.000Z'),
  });
  const weakerTopicMatch = createPost('topic-weak', {
    tags: ['AI'],
    pubDate: new Date('2026-01-20T00:00:00.000Z'),
  });

  const result = getSuggestedReading<TestPost>(
    [current, nextInSeries, strongerTopicMatch, weakerTopicMatch],
    current
  );

  assert.equal(result.mode, 'series-led');
  assert.deepEqual(
    result.posts.map(post => post.id),
    ['series-2', 'topic-strong', 'topic-weak']
  );
});

test('ranks topic-led suggestions by shared tag count and then by newer publication date', () => {
  const current = createPost('current', {
    tags: ['Flutter', 'Dart', 'News'],
    pubDate: new Date('2026-01-10T00:00:00.000Z'),
  });
  const twoSharedOlder = createPost('two-shared-older', {
    tags: ['Flutter', 'Dart'],
    pubDate: new Date('2026-01-12T00:00:00.000Z'),
  });
  const twoSharedNewer = createPost('two-shared-newer', {
    tags: ['Flutter', 'News'],
    pubDate: new Date('2026-01-18T00:00:00.000Z'),
  });
  const oneSharedNewest = createPost('one-shared-newest', {
    tags: ['Flutter'],
    pubDate: new Date('2026-01-20T00:00:00.000Z'),
  });
  const noShared = createPost('no-shared', {
    tags: ['Python'],
    pubDate: new Date('2026-01-30T00:00:00.000Z'),
  });

  const result = getSuggestedReading<TestPost>(
    [current, twoSharedOlder, twoSharedNewer, oneSharedNewest, noShared],
    current
  );

  assert.equal(result.mode, 'topic-led');
  assert.deepEqual(
    result.posts.map(post => post.id),
    ['two-shared-newer', 'two-shared-older', 'one-shared-newest']
  );
});

test('a rare topic outweighs a recent broad match and translations appear only once', () => {
  const current = createPost('current', { translationId: 'work', tags: ['AI', 'Reasoning'] });
  const older = createPost('older', { tags: ['Reasoning'], translationId: 'models' });
  const results = getSuggestedReading(
    [
      current,
      createPost('duplicate', { translationId: 'work', tags: ['AI', 'Reasoning'] }),
      older,
      createPost('newer', { tags: ['AI'], pubDate: new Date('2026-06-01') }),
      createPost('other-language', { tags: ['AI'], translationId: 'models' }),
      createPost('other', { tags: ['AI'] }),
    ],
    current
  );
  assert.deepEqual(
    results.posts.map(p => p.id),
    ['older', 'newer', 'other']
  );
  assert.equal(results.reasons['older'], 'Reasoning');
});
test('generic tags alone are insufficient and meaningful title matches work in both languages', () => {
  for (const title of ['Clustering', 'การเรียนรู้ของเครื่อง']) {
    const current = createPost('one', { title });
    const related = createPost('two', { title });
    const pool = [current, related, createPost('three')];
    assert.deepEqual(getSuggestedReading(pool, current).posts, [related]);
    assert.deepEqual(getSuggestedReading(pool, current, 0).posts, []);
  }
});
test('a distinct connection gets a slot before another post on the same topic', () => {
  const current = createPost('source', { tags: ['AI', 'Dart'] });
  const pool = ['a', 'b', 'c'].map(id => createPost(id, { tags: ['AI', 'Dart'] }));
  const extra = createPost('d', { tags: ['Dart'] });
  assert.deepEqual(
    getSuggestedReading([...pool, extra], current, 2).posts.map(p => p.id),
    ['a', 'd']
  );
});
test('incidental wording cannot fill a slot, but a named topic in a title can', () => {
  const current = createPost('essay', {
    title: 'Better Python programs',
    excerpt: 'Step by step with examples',
  });
  const unrelated = createPost('guide', {
    title: 'Better writing',
    excerpt: 'Step by step with examples',
  });
  const related = createPost('python', { title: 'Working with data', tags: ['Python'] });
  assert.deepEqual(getSuggestedReading([current, unrelated], current).posts, []);
  const result = getSuggestedReading([current, unrelated, related], current);
  assert.deepEqual(result.posts, [related]);
  assert.equal(result.reasons[related.id], 'Python');
});
test('an editorial connection follows the next installment and missing links fall back to ranking', () => {
  const series = { seriesSlug: 'guide', seriesTitle: 'Guide' };
  const current = createPost('first', {
    ...series,
    seriesOrder: 1,
    related: { translationId: 'essay', reason: 'Another perspective' },
  });
  const next = createPost('second', { ...series, seriesOrder: 2 });
  const essay = createPost('essay-en', { translationId: 'essay' });
  const result = getSuggestedReading([current, essay, next], current);
  assert.deepEqual(result.posts, [next, essay]);
  assert.equal(result.reasons[essay.id], 'Another perspective');
  assert.deepEqual(getSuggestedReading([current, next], current).posts, [next]);
});
