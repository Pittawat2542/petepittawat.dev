import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGestureDetector } from './footer-gesture.ts';

function firstReaction(position: (t: number) => [number, number], duration = 2000) {
  const detect = createGestureDetector();
  for (let t = 0; t <= duration; t += 25) {
    const [x, y] = position(t);
    const reaction = detect({ x, y, t });
    if (reaction) return { reaction, t };
  }
  return undefined;
}

test('brief, slow and interrupted motion leave the eyes curious', () => {
  assert.equal(
    firstReaction(t => [60 * Math.sin(t / 50), 0], 1200),
    undefined
  );
  assert.equal(
    firstReaction(t => [50 * Math.sin(t / 500), 10]),
    undefined
  );
  const detect = createGestureDetector();
  for (const start of [0, 1300, 2600]) {
    for (let t = start; t < start + 950; t += 25)
      assert.equal(detect({ x: 60 * Math.sin(t / 50), y: 0, t }), undefined);
  }
});
test('sustained quick zigzags tire the eyes after a delay', () => {
  assert.deepEqual(
    firstReaction(t => [60 * Math.sin(t / 50), 3 * Math.cos(t / 50)]),
    { reaction: 'tired', t: 1550 }
  );
});
test('rough circles in either direction take priority over speed', () => {
  for (const direction of [-1, 1]) {
    const result = firstReaction(t => [
      90 + 55 * Math.cos(t / 85),
      25 + direction * 43 * Math.sin(t / 85) + 2 * Math.cos(t / 22),
    ]);
    assert.deepEqual(result, { reaction: 'confused', t: 1350 });
  }
});
