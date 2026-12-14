import { start } from './fixture.mjs';
import assert from 'node:assert/strict';
export const fixture = start(true);
export async function open(t, path, width = 1360) {
  const page = await fixture.browser.newPage({
    baseURL: fixture.origin,
    viewport: { width, height: 900 },
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text().slice(0, 200));
  });
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url());
  });
  t.after(async () => {
    await page.close();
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
