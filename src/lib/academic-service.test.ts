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
