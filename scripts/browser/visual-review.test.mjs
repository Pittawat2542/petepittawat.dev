import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePixels, referenceFor, reviewedCommit, reviewedScenes } from './visual-review.mjs';

const before = 'ae46fb86eb636463c6c7e47453f5e92a08865d5f';
const after = 'd3e353d39ff03a51efa223037b0bc22422447202';

test('only reviewed scenes on an exact migration base use the pinned build', () => {
  assert.equal(reviewedCommit(before), after);
  assert.equal(reviewedCommit(after), undefined);
  assert.equal(reviewedCommit(before.slice(0, 8)), undefined);
  assert.equal(reviewedCommit('8339026183d6d46312acadd0ae584b64d59eec32'), undefined);
  assert.equal(Object.keys(reviewedScenes).length, 38);
  assert.equal(referenceFor('_-390-dark-full', before, after), 'reviewed');
  for (const scene of [
    '_-391-dark-full',
    '_blog_-390-light-empty',
    '_blog_-768-dark-loading',
    '_blog_-1024-light-error',
  ]) {
    assert.equal(referenceFor(scene, before, after), 'base');
  }
  assert.equal(referenceFor('_-390-dark-full', undefined, undefined), 'base');
  assert.throws(() => referenceFor('_-390-dark-full', before, before));
  assert.throws(() => referenceFor('_-390-dark-full', after, after));
});

test('a reviewed scene fails on one extra pixel, a reversion or changed dimensions', () => {
  const picture = (width, height, value) => ({
    info: { width, height },
    data: Buffer.alloc(width * height * 4, value),
  });
  const images = { base: picture(5, 5, 0), reviewed: picture(5, 5, 255) };
  for (let i = 3; i < images.base.data.length; i += 4) images.base.data[i] = 255;
  const expected = images[referenceFor('_-390-dark-full', before, after)];
  const next = picture(5, 5, 255);
  assert.equal(comparePixels(expected, next).count, 0);
  next.data.fill(0, 48, 51);
  assert.equal(comparePixels(expected, next).count, 1);
  assert.ok(comparePixels(expected, images.base).count > 0);
  assert.equal(comparePixels(expected, picture(5, 6, 255)).count, 'dimensions');
});
