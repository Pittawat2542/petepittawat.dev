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
test('Thai article has localized controls and homepage destination', async t => {
  const page = await open(t, '/th/blog/the-common-language-of-knowledge/');
  assert.equal(await page.locator('.site-logo-link').getAttribute('href'), '/th/');
  assert.match(await page.getByRole('progressbar').first().getAttribute('aria-label'), /[ก-๙]/);
  assert.equal(await page.getByText('Skip to main content').count(), 0);
  assert.equal(await page.getByRole('link', { name: /^Read (external )?blog post/ }).count(), 0);
});
test('all nondefault sort orders and short queries can be reset', async t => {
  const page = await open(t, '/projects/');
  for (const query of ['sort=oldest', 'sort=title-az', 'sort=title-za', 'q=a']) {
    await page.goto('/projects/?' + query);
    await page.locator('[data-clear-all]').click();
    await page.locator('[data-clear-all]').waitFor({ state: 'hidden' });
    assert.equal(new URL(page.url()).search, '');
  }
});
test('explicit theme owns scripted cover artwork', async t => {
  const page = await open(t, '/blog/', 1440, { colorScheme: 'dark' });
  await page.locator('#navbar-theme').click();
  await page.waitForFunction(() =>
    document.querySelector('.card-cover img').currentSrc.endsWith('.light.webp')
  );
  await page.emulateMedia({ colorScheme: 'light' });
  await page.locator('#navbar-theme').click();
  await page.waitForFunction(
    () => !document.querySelector('.card-cover img').currentSrc.endsWith('.light.webp')
  );
});
test('error page omits canonical URL and requests no indexing', async t => {
  const page = await open(t, '/404.html');
  assert.equal(await page.locator('link[rel=canonical]').count(), 0);
  assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex/);
});
