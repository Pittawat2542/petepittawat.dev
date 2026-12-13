import assert from 'node:assert/strict';
import test from 'node:test';
import { recentActivity } from './home-activity.ts';

const now = new Date('2026-10-01T00:00:00Z');
const paper = {
  year: 2026,
  title: 'Study',
  url: 'https://arxiv.org/abs/2609.39846',
  type: 'preprint',
  authors: 'A',
  venue: 'arXiv',
  tags: [],
  artifacts: [],
};
const project = { year: 2026, title: 'Tool', links: [], summary: 'Demo', tags: [] };
const talk = {
  title: 'Panel',
  date: new Date('2026-06-18'),
  audience: 'Conference',
  audienceUrl: null,
  mode: 'online' as const,
  resources: [],
  tags: ['Panel'],
};

test('homepage activity preserves precision and excludes future events', () => {
  const result = recentActivity(
    {
      publications: [paper],
      projects: [project],
      talks: [talk, { ...talk, date: new Date('2027-01-02') }],
      posts: [],
    },
    now
  );
  assert.deepEqual(
    result.map(({ date, kind }) => [date, kind]),
    [
      ['2026-09', 'preprint'],
      ['2026-06-18', 'panel'],
      ['2026', 'project'],
    ]
  );
  assert.equal(result[1]?.href, null);
});
test('a publication year never borrows a different preprint year and posts use their destination', () => {
  const posts = [{ title: 'Note', href: '/th/blog/note/', pubDate: new Date('2026-07-01') }];
  const result = recentActivity(
    {
      publications: [{ ...paper, year: 2025 }],
      projects: [{ ...project, year: 2024 }],
      talks: [talk],
      posts,
    },
    now
  );
  assert.deepEqual(
    result.map(item => item.date),
    ['2026-07-01', '2026-06-18', '2025']
  );
  assert.equal(result[0]?.href, posts[0]?.href);
});
