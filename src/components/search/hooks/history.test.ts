import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeRecent } from './useRecentSearches.ts';
test('history ignores malformed records and keeps six distinct trimmed queries', () => {
  assert.deepEqual(normalizeRecent({}), []);
  assert.deepEqual(
    normalizeRecent([false, null, '', '  Thai ', 'THAI', 7, 'ไทย', 'a', 'b', 'c', 'd', 'e']),
    ['Thai', 'ไทย', 'a', 'b', 'c', 'd']
  );
});
