import { start, testPage } from './fixture.mjs';
import assert from 'node:assert/strict';
export const fixture = start(true);
export async function open(t, path, width = 1360) {
  const page = await testPage(fixture, t, true, width);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text().slice(0, 200));
  });
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url());
  });
  t.after(async () => {
    assert.deepEqual(errors, []);
  });
  await visit(page, path);
  return page;
}
export async function visit(page, path) {
  await page.goto(path);
  await page.waitForSelector('astro-island:not([ssr])', { state: 'attached' });
}
export const button = (page, name) => page.getByRole('button', { name, exact: true });
