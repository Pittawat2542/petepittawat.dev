import assert from 'node:assert/strict';
import test from 'node:test';
import { academicTimeline } from './academic-service.ts';

test('groups review cycles without merging distinct roles', () => {
  const review = { venue: 'ACL ARR', roles: ['Reviewer'], year: 2026 };
  const [group] = academicTimeline([
    { ...review, cycle: 'May' },
    { ...review, cycle: 'August' },
    { ...review, roles: ['Area chair'] },
  ]);
  assert.deepEqual(
    group?.entries.map(({ role, cycles }) => [role, cycles]),
    [
      ['Reviewer', ['May', 'August']],
      ['Area chair', []],
    ]
  );
});

test('expands recurring service newest first with the correct link for each year', () => {
  const roles = ['Reviewer'];
  const timeline = academicTimeline([
    {
      venue: 'IEEE ICCE',
      roles,
      links: [
        { year: 2024, url: '/2024' },
        { year: 2026, url: '/2026' },
      ],
    },
    { venue: 'Journal', roles, years: [2024, 2025, 2026], url: '/journal' },
  ]);
  assert.deepEqual(
    timeline.map(({ year, entries }) => [year, ...entries.map(entry => entry.url)]),
    [
      [2026, '/2026', '/journal'],
      [2025, '/journal'],
      [2024, '/2024', '/journal'],
    ]
  );
});

test('orders service by latest cycle or event month, then year-only journals', () => {
  const base = { year: 2026, roles: ['Reviewer'] };
  const [group] = academicTimeline([
    { ...base, venue: 'Journal', journal: true },
    { ...base, venue: 'ARR', cycle: 'October' },
    { ...base, venue: 'ARR', cycle: 'May' },
    { ...base, venue: 'ARR', cycle: 'May' },
    { ...base, venue: 'Workshop', eventMonth: 11 },
    { ...base, venue: 'Conference', eventMonth: 1 },
  ]);
  assert.deepEqual(
    group?.entries.map(e => [e.venue, e.cycles]),
    [
      ['Workshop', []],
      ['ARR', ['May', 'October']],
      ['Conference', []],
      ['Journal', []],
    ]
  );
});

test('keeps separate journal and conference badges and groups cycles within one year', () => {
  const review = { venue: 'Example', roles: ['Reviewer'], year: 2026 };
  const timeline = academicTimeline([
    { ...review, cycle: 'June' },
    { ...review, journal: true },
    { ...review, year: 2025, cycle: 'May' },
  ]);
  assert.deepEqual(
    timeline.map(({ entries }) => entries.map(e => [e.journal, e.cycles])),
    [
      [
        [false, ['June']],
        [true, []],
      ],
      [[false, ['May']]],
    ]
  );
});
