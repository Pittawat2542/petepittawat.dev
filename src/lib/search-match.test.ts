import assert from 'node:assert/strict';
import test from 'node:test';
import { createSearch } from './search-match.ts';

test('whole titles, phrases, prefixes and typos rank in descending order', () => {
  const { match } = createSearch('machine learning');
  const scores = [
    'Machine Learning',
    'Intro to Machine-Learning',
    'Learning Machine',
    'Learning Machines',
    'Learning Machien',
  ].map(title => match({ title })?.score ?? 0);
  assert.ok(scores.every((score, i) => score > (scores[i + 1] ?? 0)));
});

test('matches one insertion, deletion, substitution or swap, but not scattered letters', () => {
  const content = { title: 'Flutter' };
  for (const query of ['fluttter', 'fluter', 'flutxer', 'flutetr']) {
    assert.ok(createSearch(query).match(content), query);
  }
  assert.equal(
    createSearch('flutter').match({ title: 'First let us try to explain recursion' }),
    null
  );
  assert.deepEqual(createSearch('fltr').match(content)?.titlePositions, [0, 1, 3, 6]);
  assert.equal(createSearch('AI').match({ title: 'training data' }), null);
  assert.ok(createSearch('AI').match({ title: 'OpenAI' }));
  assert.equal(createSearch('2025').match({ title: '2026' }), null);
});

test('all terms must match, with ordered unique highlights across fields', () => {
  const content = { title: '📚 Deep-Learning', tags: ['AI'], extra: { year: 2026 } };
  assert.deepEqual(
    createSearch('learning AI deep deep 2026').match(content)?.titlePositions,
    [3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15]
  );
  assert.equal(createSearch('deep missing').match(content), null);
  assert.deepEqual(
    createSearch('nlp').match({ title: 'Natural Language Processing' })?.titlePositions,
    [0, 8, 17]
  );
  assert.ok(createSearch('ภาษาไทย').match({ title: 'เรียนภาษาไทย' }));
});

test('tag searches and suggestions use the same single-tag match', () => {
  const { match, matchTag } = createSearch('#machine learnign');
  assert.ok(matchTag('Machine Learning'));
  assert.ok(match({ title: 'Paper', tags: ['Machine Learning'] }));
  assert.equal(match({ title: 'Machine Learning', tags: ['Machine', 'Learning'] }), null);
});
