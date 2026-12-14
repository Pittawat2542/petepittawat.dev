import assert from 'node:assert/strict';
import test from 'node:test';
import {
  comparePixels,
  referenceFor,
  reviewedCommit,
  reviewedScenes,
  warningCommit,
  warningScene,
} from './visual-review.mjs';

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

test('the warning review only changes the expected search error scene on known bases', () => {
  const colorBase = 'b932d5f391f0f6e8456a75e6fc29419b43efec36';
  const warning = 'ca721f9c3d8afa9e8a0026914d3e12b707d7ad10';
  assert.equal(warningCommit(colorBase), warning);
  assert.equal(warningCommit('357e975df3d439b4cbe28ff724c613756f15b093'), warning);
  assert.throws(() => referenceFor(warningScene, before, before, warning));
  assert.equal(warningCommit(warning), undefined);
  assert.equal(warningCommit(colorBase.slice(0, 8)), undefined);
  assert.equal(referenceFor(warningScene, colorBase, undefined, warning), 'warning');
  assert.equal(referenceFor(warningScene, before, after, warning), 'warning');
  assert.equal(referenceFor('_-390-dark-full', before, after, warning), 'reviewed');
  assert.equal(referenceFor('_blog_-768-dark-loading', before, after, warning), 'base');
  assert.equal(referenceFor(warningScene, colorBase), 'base');
  assert.throws(() => referenceFor(warningScene, colorBase, undefined, after));
  assert.throws(() => referenceFor(warningScene, warning, undefined, warning));
});
