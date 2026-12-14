import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('activation removes only superseded site caches', async () => {
  const removed = [];
  const handlers = {};
  const self = {
    clients: { claim() {} },
    addEventListener(name, handler) {
      handlers[name] = handler;
    },
  };
  const caches = {
    keys: () => [
      'pittawat-runtime-old',
      'runtime-other',
      'runtime-v2026-10-static-listings-01',
      'unrelated',
    ],
    delete: key => removed.push(key),
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { self, caches });
  let work;
  handlers.activate({
    waitUntil(promise) {
      work = promise;
    },
  });
  await work;
  assert.deepEqual(removed, ['pittawat-runtime-old', 'runtime-v2026-10-static-listings-01']);
});
test('only content-addressed Astro files receive immutable headers', () => {
  const headers = readFileSync('public/_headers', 'utf8');
  assert.match(headers, /\/_astro\/\*\n[^\n]+immutable/);
  assert.doesNotMatch(headers.slice(headers.indexOf('/og/*')), /immutable/);
});
