import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, search } from './site.mjs';
test('saved search objects cannot prevent opening and reopening', async t => {
  const page = await open(t, '/blog/');
  await page.evaluate(() => localStorage.setItem('recent-searches', '{}'));
  await page.reload();
  for (let i = 0; i < 2; i++) {
    await search(page, '');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
  }
});
test('malformed search data shows retry', async t => {
  const page = await open(t, '/');
  await page.route('**/search.json', route => route.fulfill({ json: { items: [{}] } }));
  await page.reload();
  await search(page, 'Flutter');
  await page.getByRole('button', { name: 'Retry' }).waitFor();
});