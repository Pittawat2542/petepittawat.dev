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

test('archive navigations share an offline copy and downloads bypass the worker', async () => {
  const handlers = {};
  const entries = new Map();
  const origin = 'https://petepittawat.dev';
  let online = true;
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    URL,
    location: { origin },
    self: { addEventListener: (name, fn) => (handlers[name] = fn) },
    caches: {
      open: () => ({ match: key => entries.get(key), put: (key, res) => entries.set(key, res) }),
    },
    fetch: async () => {
      if (!online) throw Error('Offline');
      return new Response('archive');
    },
  });
  async function navigate(path, headers = {}) {
    const tasks = [];
    let response;
    handlers.fetch({
      request: {
        method: 'GET',
        mode: 'navigate',
        destination: 'document',
        url: origin + path,
        headers,
      },
      respondWith: promise => (response = promise),
      waitUntil: task => tasks.push(task),
    });
    await Promise.all(tasks);
    return response;
  }
  await navigate('/projects/?q=a');
  await navigate('/projects/?q=b');
  assert.deepEqual([...entries.keys()], [origin + '/projects/']);
  online = false;
  assert.equal(await (await navigate('/projects/?q=c')).text(), 'archive');
  assert.equal(await navigate('/files/slides.pdf'), undefined);
  assert.equal(await navigate('/files/slides.pdf', { Range: 'bytes=10-20' }), undefined);
});
