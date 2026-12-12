import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { preview } from 'astro';
import { chromium } from 'playwright';
import components from '../docs/app/src/components/catalog.json' with { type: 'json' };
import { screens } from '../docs/app/src/screens/catalog.ts';

let server, browser;
const dist = 'docs/app/dist';
before(async () => {
  server = await preview({
    root: 'docs/app',
    server: { host: '127.0.0.1', port: 0 },
    logLevel: 'silent',
  });
  browser = await chromium.launch(
    existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }
  );
});
after(async () => {
  await browser?.close();
  await server?.stop();
});
async function open(t, path, width = 1360) {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + server.port,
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
async function visit(page, path) {
  await page.goto(path);
  await page.waitForSelector('astro-island:not([ssr])', { state: 'attached' });
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
test('catalog coverage, static links and anchors', () => {
  assert.equal(components.length, 122);
  assert.equal(new Set(components.map(c => c.category)).size, 11);
  assert.equal(screens.length, 22);
  assert.equal(readdirSync(dist + '/foundations').length, 10);
  assert.equal(readdirSync(dist + '/assets/screen-previews').length, 43);
  for (const c of components)
    assert.ok(existsSync(dist + '/components/' + c.id + '/index.html'), c.id);
  for (const s of screens) {
    for (const part of s.parts)
      assert.ok(
        components.some(c => c.id === part),
        part
      );
    for (const w of s.desktop ? [390, 1200] : [390])
      assert.ok(existsSync(dist + '/assets/screen-previews/' + s.id + '-' + w + '.jpg'), s.id);
  }
  for (const file of readdirSync(dist, { recursive: true }).filter(n => n.endsWith('index.html'))) {
    const html = readFileSync(dist + '/' + file, 'utf8');
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const { pathname, hash } = new URL(href, 'http://localhost');
      const target = dist + pathname + (pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), file + ' → ' + href);
      if (hash)
        assert.ok(readFileSync(target, 'utf8').includes('id="' + hash.slice(1) + '"'), href);
    }
  }
});
test('keyboard search, filters, bookmarks, history and component variants', async t => {
  const page = await open(t, '/');
  await button(page, 'Search').focus();
  await page.keyboard.press('Control+k');
  const field = page.getByRole('searchbox');
  await field.fill('nonsensequery');
  await page.getByText('No matches.', { exact: false }).waitFor();
  await field.fill('button');
  await page.getByLabel('Collection', { exact: true }).selectOption('components');
  await page.keyboard.press('Escape');
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute('aria-label')),
    'Search'
  );
  await visit(page, '/components/');
  assert.equal(await page.locator('article.card').count(), 122);
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Core UI');
  await page.getByRole('searchbox').fill('Button');
  await button(page, 'Save Button').click();
  await button(page, 'list view').click();
  await page.locator('a[href^="/components/Button/"]:visible').first().click();
  await page.locator('.state-row').first().waitFor();
  await button(page, 'Large').click();
  await button(page, 'Before').click();
  assert.equal(await page.locator('.stage.new').isVisible(), false);
  await page.goBack();
  await page.locator('.state-row').first().waitFor();
  await page.goForward();
  await page.waitForURL(/mode=current/);
  await page.getByLabel('Saved components').click();
  await page.getByText('1 of 122 components', { exact: true }).waitFor();
  assert.equal(await page.locator('article.card').count(), 1);
});
test('legacy links, screen sync and relationships', async t => {
  const page = await open(t, '/screen-layouts.html#screen=home&layout=both');
  await page.waitForURL(/screens\/home/);
  await page.waitForFunction(() => document.querySelector('.scaled')?.offsetHeight > 1000);
  await page
    .locator('.scroll')
    .first()
    .evaluate(el => {
      el.scrollTop = 400;
    });
  await page.waitForFunction(() => document.querySelectorAll('.scroll')[1].scrollTop > 100);
  await button(page, 'Sync scroll').click();
  await page.locator('.links a[href^="/components/Header/"]').click();
  await page.locator('.links a[href^="/screens/home/"]').waitFor();
  await visit(page, '/shared-components.html#item=Chip');
  await page.waitForURL(/components\/Badge/);
  await visit(page, '/screens/menu/');
  assert.equal(await button(page, 'Desktop').count(), 0);
  assert.equal(await page.locator('.scroll img').getAttribute('width'), '390');
});
test('foundation export, motion and Thai text', async t => {
  const page = await open(t, '/design-system.html#typography');
  await page.waitForURL(/foundations\/typography/);
  await button(page, 'ไทย').click();
  const frame = page.frameLocator('iframe[title="Redesign Typography"]');
  await frame.locator('#type [lang=th]').first().waitFor();
  await frame.locator('#tokens').click();
  const download = page.waitForEvent('download');
  await frame.locator('#download').click();
  assert.match((await download).suggestedFilename(), /redesign-light-1200-th.css/);
  await visit(page, '/foundations/motion/');
  await page.frameLocator('.foundation').getByText('Reduced motion', { exact: true }).waitFor();
});
test('mobile and tablet navigation, themes and viewport fit', async t => {
  const page = await open(t, '/', 390);
  await button(page, 'Navigation').click();
  await page.getByRole('dialog').getByText('Screens').click();
  await button(page, 'Filters').click();
  await button(page, 'Mobile').click();
  await page.keyboard.press('Escape');
  await page.waitForURL(/device=mobile/);
  for (const width of [390, 820, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/',
      '/philosophy/',
      '/philosophy/decisions/',
      '/foundations/',
      '/components/Button/',
      '/screens/thai/?device=mobile',
    ]) {
      await visit(page, path);
      for (let n = 0; n < 2; n++) {
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          width + ' ' + path
        );
        await button(page, 'Dark mode').click();
      }
    }
  }
});
test('all screen widths, reference frames and approved component examples', async t => {
  const page = await open(t, '/screens/');
  for (const screen of screens) {
    for (const device of screen.desktop ? ['desktop', 'mobile'] : ['mobile']) {
      await page.goto('/preview/screen/?id=' + screen.id + '&device=' + device);
      await page.locator('#mock > *').first().waitFor({ state: 'attached' });
      assert.equal(
        await page.locator('#mock').evaluate(el => el.offsetWidth),
        device === 'mobile' ? 390 : 1200
      );
      assert.equal(
        await page.evaluate(
          () => Array.from(document.images).filter(img => !img.naturalWidth).length
        ),
        0,
        screen.id
      );
    }
  }
  for (const name of readdirSync(dist + '/foundations').filter(s => s !== 'index.html')) {
    await visit(page, '/foundations/' + name + '/');
    const frame = page.frameLocator('.foundation').last();
    await frame.locator('#' + name).waitFor();
    assert.ok((await frame.locator('#code').textContent()).includes('--ds-'), name);
    for (const link of await frame
      .locator('#' + name + ' a')
      .evaluateAll(links => links.map(a => a.pathname))) {
      assert.ok(existsSync(dist + link), link);
    }
  }
  for (const c of components.filter(c => c.reference)) {
    await visit(page, '/components/' + c.id + '/');
    await page.locator('.state-row').first().waitFor();
  }
});
