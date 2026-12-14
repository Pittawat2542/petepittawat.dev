import { checkColors } from './colors.mjs';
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
  await page.locator('button[data-locale=th]').press('Enter');
  await page.locator('button[data-locale=th][aria-pressed=true]').waitFor();
  assert.equal(
    await page
      .locator('.card-cover source')
      .first()
      .evaluate(source => matchMedia(source.media).matches),
    true
  );
  await page.emulateMedia({ colorScheme: 'light' });
  await page.locator('#navbar-theme').click();
  await page.locator('button[data-locale=en]').press('Enter');
  await page.locator('button[data-locale=en][aria-pressed=true]').waitFor();
  await page.waitForFunction(
    () => !document.querySelector('.card-cover img').currentSrc.endsWith('.light.webp')
  );
});
test('error page omits canonical URL and requests no indexing', async t => {
  const page = await open(t, '/404.html');
  assert.equal(await page.locator('link[rel=canonical]').count(), 0);
  assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex/);
});

test('long Thai article preserves native outline targets at phone width', async t => {
  const page = await open(t, '/th/blog/the-common-language-of-knowledge/', 390);
  const outline = page.locator('.toc-root a[data-heading-id]');
  assert.ok((await outline.count()) > 1);
  const ids = await outline.evaluateAll(links => links.map(link => link.dataset.headingId));
  const menu = await page
    .locator('.reading-bar a[data-heading-id]')
    .evaluateAll(links => links.map(link => link.dataset.headingId));
  assert.deepEqual(menu, ['post-article', ...ids]);
  assert.ok(
    await outline.evaluateAll(links =>
      links.every(link => document.getElementById(link.dataset.headingId))
    )
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('IME confirmation leaves search open and modified Enter opens the selected link separately', async t => {
  const page = await open(t, '/projects/');
  const input = await search(page, 'Flutter');
  const dialog = page.getByRole('dialog');
  const selected = dialog.getByRole('row', { selected: true });
  await selected.waitFor();
  const destination = new URL(await selected.getByRole('link').getAttribute('href'), page.url())
    .href;
  for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
    await input.dispatchEvent('keydown', { key: 'Enter', ...init });
    assert.ok(await dialog.isVisible());
    assert.equal(await input.inputValue(), 'Flutter');
  }
  const opened = page.context().waitForEvent('page', { timeout: 5000 });
  await input.press('Control+Enter');
  const target = await opened;
  await target.waitForURL(destination, { waitUntil: 'commit', timeout: 5000 });
  await target.close();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).pathname, '/projects/');
  await search(page, 'Flutter');
  const [clicked] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 5000 }),
    selected.getByRole('link').click({ modifiers: ['ControlOrMeta'] }),
  ]);
  await clicked.waitForURL(destination, { waitUntil: 'commit', timeout: 5000 });
  await clicked.close();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).pathname, '/projects/');
});

test('status text, borders and solid fills have contrast in both site themes', async t => {
  const page = await open(t, '/projects/');
  for (const light of [false, true]) {
    await page
      .locator('html')
      .evaluate((root, light) => root.classList.toggle('light', light), light);
    await checkColors(page);
  }
});
