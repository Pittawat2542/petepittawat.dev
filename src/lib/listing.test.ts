import assert from 'node:assert/strict';
import test from 'node:test';
import {
  archiveTopics,
  filterLabel,
  formatResultCount,
  buildSeriesIndex,
  listingOptions,
  listingHashTarget,
  listingTagCounts,
  listingUrl,
  readListingState,
  selectListing,
} from './listing.ts';
import type { ListingItem } from './listing.ts';
const items: ListingItem[] = [
  {
    id: 'b',
    title: 'Beta',
    search: 'beta ai research',
    date: 200,
    tags: ['AI', 'AI'],
    fields: { year: '2026', type: 'paper' },
  },
  {
    id: 'a',
    title: 'Alpha',
    search: 'alpha frontend',
    date: 100,
    tags: ['Web'],
    fields: { year: '2025', type: 'project' },
  },
  {
    id: 'c',
    title: 'Gamma',
    search: 'gamma ai frontend',
    date: 200,
    tags: ['AI', 'Web'],
    fields: { year: '2026', type: 'paper' },
  },
];
test('search, tag OR, and field AND filters preserve stable sorting', () => {
  const state = readListingState(new URL('https://example.com/?q=ai&tag=AI&year=2026'));
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['b', 'c']
  );
  state.sort = 'title-za';
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['c', 'b']
  );
  state.q = '';
  state.tags = ['AI', 'Web'];
  state.filters = {};
  state.sort = 'oldest';
  assert.equal(selectListing(items, state).length, 3);
  state.q = 'unmatched';
  assert.equal(selectListing(items, state).length, 0);
});
test('clearing a topic opens the full blog and stays clear on reload', () => {
  const url = new URL('https://example.com/tags/ai/');
  const state = readListingState(url, ['AI']);
  assert.equal(selectListing(items, state).length, 2);
  state.tags = [];
  const cleared = listingUrl(url, state, true, ['AI']);
  assert.equal(cleared.pathname, '/blog/');
  assert.equal(cleared.searchParams.has('tag'), false);
  assert.equal(selectListing(items, readListingState(cleared)).length, 3);
});
test('expanding a topic to multiple tags keeps the language, filters, sort and anchor', () => {
  const url = new URL(
    'https://example.com/tags/ai/?lang=th&year=2026&q=frontend&sort=oldest#blog-c'
  );
  const state = readListingState(url, ['AI']);
  assert.equal(listingUrl(url, state, true, ['AI']).pathname, '/tags/ai/');
  state.tags.push('Web');
  const destination = listingUrl(url, state, true, ['AI']);
  assert.equal(destination.pathname, '/blog/');
  assert.equal(destination.hash, '#blog-c');
  assert.deepEqual(readListingState(destination), state);
});
test('legacy links that override a topic load the corresponding blog view', () => {
  for (const tag of ['', 'Web']) {
    const url = new URL(`https://example.com/tags/ai/?tag=${tag}&lang=th`);
    const state = readListingState(url, ['AI']);
    const destination = listingUrl(url, state, true, ['AI']);
    assert.equal(destination.pathname, '/blog/');
    assert.equal(destination.searchParams.get('lang'), 'th');
    assert.deepEqual(destination.searchParams.getAll('tag'), tag ? ['Web'] : []);
  }
});
test('URL state preserves anchors and unrelated parameters and restores removed filters', () => {
  const url = new URL(
    'https://example.com/publications/?utm_source=test&q=old#publication-item-2026'
  );
  const state = readListingState(url);
  state.q = 'new';
  state.filters['year'] = ['2026'];
  const next = listingUrl(url, state, false);
  assert.equal(next.hash, url.hash);
  assert.equal(next.searchParams.get('utm_source'), 'test');
  assert.equal(next.searchParams.get('q'), 'new');
  assert.equal(next.searchParams.has('tag'), false);
  state.filters['year'] = [];
  assert.equal(listingUrl(next, state, false).searchParams.has('year'), false);
  assert.equal(readListingState(new URL('https://example.com/?sort=invalid')).sort, 'newest');
});
test('options and counts are calculated once without double counting tags', () => {
  assert.deepEqual(listingOptions(items, ['year'])['year'], ['2026', '2025']);
  assert.deepEqual(listingTagCounts(items), { AI: 2, Web: 2 });
});
test('series index honors explicit orders and computes date-based fallback', () => {
  const posts = [
    { id: 'late', data: { seriesSlug: 's', seriesTitle: 'Series', pubDate: new Date(200) } },
    {
      id: 'early',
      data: { seriesSlug: 's', seriesTitle: 'Series', pubDate: new Date(100), seriesOrder: 4 },
    },
  ];
  const index = buildSeriesIndex(posts);
  assert.equal(index.get('early')?.partNumber, 1);
  assert.equal(index.get('late')?.partNumber, 2);
  assert.equal(index.get('late')?.totalParts, 2);
  assert.equal(posts[0]?.id, 'late');
});
test('large lists keep all items available and use precomputed search metadata', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({
    ...(items[i % items.length] as ListingItem),
    id: String(i),
  }));
  const state = readListingState(new URL('https://example.com/'));
  assert.equal(selectListing(many, state).length, 500);
  state.q = 'frontend';
  assert.equal(selectListing(many, state).length, 333);
});

test('publication deep links accept both current and previous search anchors', () => {
  assert.equal(listingHashTarget('pub-paper-2026'), 'publication-paper-2026');
  assert.equal(listingHashTarget('publication-paper-2026'), 'publication-paper-2026');
  assert.equal(listingHashTarget('project-paper-2026'), 'project-paper-2026');
});

test('topic counts respect search and year while allowing a different topic', () => {
  const state = readListingState(new URL('https://example.com/?year=2026&tag=Web'));
  assert.deepEqual(archiveTopics(items, state, 2), {
    expandable: false,
    total: 2,
    topics: [
      { tag: 'AI', count: 2 },
      { tag: 'Web', count: 1 },
    ],
  });
  state.q = 'beta';
  assert.deepEqual(archiveTopics(items, state, 2), {
    expandable: false,
    total: 1,
    topics: [
      { tag: 'AI', count: 1 },
      { tag: 'Web', count: 0 },
    ],
  });
});

test('topic search and expansion include topics beyond the first seven', () => {
  const example = items[0];
  assert.ok(example);
  const many = Array.from({ length: 12 }, (_, i) => ({
    ...example,
    tags: ['Topic ' + String(i).padStart(2, '0')],
  }));
  const state = readListingState(new URL('https://example.org/'));
  assert.equal(archiveTopics(many, state, 2).topics.length, 7);
  assert.equal(archiveTopics(many, state, 2, { expanded: true }).topics.length, 12);
  assert.deepEqual(archiveTopics(many, state, 2, { query: ' tOpIc 11 ' }).topics, [
    { tag: 'Topic 11', count: 1 },
  ]);
  assert.deepEqual(archiveTopics(many, state, 2, { query: 'missing' }).topics, []);
  assert.equal(formatResultCount(1, 'blog'), '1 post');
  assert.equal(formatResultCount(2, 'projects'), '2 projects');
});

test('year choices match any selected year and intersect with topics and type', () => {
  const url = new URL('https://example.com/projects/?year=2025&year=2026&year=2026&tag=Web');
  const state = readListingState(url);
  assert.deepEqual(state.filters['year'], ['2025', '2026']);
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['c', 'a']
  );
  assert.deepEqual(readListingState(listingUrl(url, state, false)), state);
  state.filters['type'] = ['paper'];
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['c']
  );
  state.filters['year'] = ['2025'];
  assert.equal(selectListing(items, state).length, 0);
});

test('multi-select fields match any value and intersect with other filters', () => {
  const url = new URL('https://example.com/?type=project&type=paper&type=paper');
  const state = readListingState(url);
  assert.equal(selectListing(items, state).length, 3);
  state.filters['year'] = ['2025'];
  const next = listingUrl(url, state, false);
  assert.deepEqual(next.searchParams.getAll('type'), ['project', 'paper']);
  assert.deepEqual(
    selectListing(items, readListingState(next)).map(item => item.id),
    ['a']
  );
  assert.equal(filterLabel('type', 'open source'), 'Open Source');
  assert.equal(filterLabel('audience', '1st Year CS students'), '1st Year CS Students');
});

test('old talk links keep the venue and audience after cleanup', () => {
  const url = new URL('https://example.com/talks/?mode=on-site:+SIT,+KMUTT&audience=Online');
  assert.deepEqual(readListingState(url).filters, {
    mode: ['on-site'],
    venue: ['SIT, KMUTT'],
    audience: ['SiData+ Journal Club'],
  });
});

test('fuzzy search spans archive metadata and tags while respecting filters and counts', () => {
  const state = readListingState(new URL('https://example.com/?q=web+frontned&year=2026'));
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['c']
  );
  assert.equal(archiveTopics(items, state, 2).total, 1);
  state.q = '#AI';
  assert.deepEqual(
    selectListing(items, state).map(item => item.id),
    ['b', 'c']
  );
});
