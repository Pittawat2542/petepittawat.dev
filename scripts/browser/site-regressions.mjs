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

test('404 stars stay centered on the orbit across screen sizes', async t => {
  const page = await open(t, '/404.html', 1280, { reducedMotion: 'no-preference' });
  for (const [width, height] of [
    [1280, 800],
    [920, 610],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    if (width <= 850) {
      const buttons = await page.locator('.recovery-actions').boundingBox();
      const top = await page
        .locator('.destinations a')
        .evaluateAll(links => Math.min(...links.map(link => link.getBoundingClientRect().top)));
      assert.ok(top > buttons.y + buttons.height, `Stars must follow the actions at ${width}px`);
    }
    const offsets = await page.locator('.destinations').evaluate(nav => {
      const ellipse = nav.querySelector('ellipse').getBoundingClientRect();
      const rx = ellipse.width / 2;
      const ry = ellipse.height / 2;
      return [...nav.querySelectorAll('.star use')].map(star => {
        const box = star.getBoundingClientRect();
        const x = box.x + box.width / 2 - ellipse.x - rx;
        const y = box.y + box.height / 2 - ellipse.y - ry;
        return Math.abs(Math.hypot(x / rx, y / ry) - 1) * Math.max(rx, ry);
      });
    });
    assert.equal(offsets.length, 4);
    assert.ok(
      offsets.every(px => px < 1),
      `Orbit offsets at ${width}px: ${offsets}`
    );
  }
});

test('404 orbit pauses on hover, focus and request, and respects reduced motion', async t => {
  const page = await open(t, '/404.html', 1280, { reducedMotion: 'no-preference' });
  const artwork = page.locator('.planet, .destinations .star use');
  const states = () =>
    artwork.evaluateAll(nodes => nodes.map(el => getComputedStyle(el).animationPlayState));
  const running = Array(5).fill('running');
  const paused = Array(5).fill('paused');
  const toggle = page.getByRole('button', { name: 'Pause motion' });
  const writing = page
    .getByRole('navigation', { name: 'Explore the site' })
    .getByRole('link', { name: 'Writing' });
  assert.deepEqual(await states(), running);
  await writing.hover();
  assert.deepEqual(await states(), paused);
  await page.mouse.move(0, 0);
  assert.deepEqual(await states(), running);
  await toggle.click();
  assert.deepEqual(await states(), paused);
  await toggle.click();
  assert.deepEqual(await states(), running);
  await page.keyboard.press('Shift+Tab');
  assert.deepEqual(await states(), paused);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await toggle.isVisible(), false);
  assert.ok(
    await artwork.evaluateAll(nodes =>
      nodes.every(el => getComputedStyle(el).animationName === 'none')
    )
  );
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

test('article tips and information headings use the accessible status text colors', async t => {
  for (const [path, kind, role] of [
    ['/blog/flutter-version-number/', 'tip', 'success'],
    [
      '/blog/review-line-developer-day-2020-the-past-and-future-of-machine-learning-research/',
      'info',
      'info',
    ],
  ]) {
    const page = await open(t, path);
    const title = page.locator('.callout.' + kind + ' .callout-title').first();
    for (const light of [true, false]) {
      const pair = await title.evaluate(
        (el, { light, role }) => {
          document.documentElement.classList.toggle('light', light);
          const probe = document.createElement('span');
          probe.style.color = 'var(--text-' + role + ')';
          document.body.append(probe);
          const colors = [getComputedStyle(el).color, getComputedStyle(probe).color];
          probe.remove();
          return colors;
        },
        { light, role }
      );
      assert.equal(pair[0], pair[1], kind);
    }
  }
});

test('search failure uses the shared warning foreground and tint in both themes', async t => {
  const page = await open(t, '/blog/');
  await page.route('**/search.json', route => route.fulfill({ status: 503 }));
  await page.reload();
  await search(page, 'Flutter');
  const alert = page.getByRole('alert');
  await alert.waitFor();
  for (const light of [true, false]) {
    const [actual, expected] = await alert.evaluate((el, light) => {
      document.documentElement.classList.toggle('light', light);
      const sample = document.createElement('span');
      sample.style.cssText = 'color:var(--text-warning);background:var(--surface-warning)';
      el.append(sample);
      const pair = node => {
        const css = getComputedStyle(node);
        return [css.color, css.backgroundColor];
      };
      const pairs = [pair(el.querySelector('.search-feedback__icon')), pair(sample)];
      sample.remove();
      return pairs;
    }, light);
    assert.deepEqual(actual, expected);
  }
});

test('invalid Thai fragments keep English cards and allow retry', async t => {
  const page = await open(t, '/blog/?lang=en');
  const cards = page.locator('[data-listing-item]');
  const initial = await cards.count();
  const src = await page.locator('[data-locale-url]').getAttribute('data-locale-url');
  let attempt = 0;
  await page.route(src, route => {
    const fragments = [
      '<main>Fallback</main>',
      '<ul data-featured-list></ul><ul data-grid-list><li data-listing-item data-meta="{}"></li></ul>',
    ];
    const body = fragments[attempt++];
    return body ? route.fulfill({ contentType: 'text/html', body }) : route.continue();
  });
  await page.locator('button[data-locale=th]').press('Enter');
  const retry = page.getByRole('button', { name: 'Retry', exact: true });
  for (let i = 0; i < 2; i++) {
    await retry.waitFor();
    assert.equal(await cards.count(), initial);
    assert.equal(await page.locator('[data-locale=en]').getAttribute('aria-pressed'), 'true');
    await retry.click();
  }
  await page.locator('button[data-locale=th][aria-pressed=true]').waitFor();
  assert.ok((await cards.count()) > 0);
});

test('conflicting archive hash canonicalizes the recovered filters', async t => {
  const page = await open(t, '/projects/');
  const id = await page.locator('[data-listing-item]').first().getAttribute('id');
  await page.goto('/projects/?q=no-match-xyz#' + id);
  await page.waitForURL(url => !url.search && url.hash === '#' + id);
  await page.reload();
  assert.equal(await page.locator('[data-listing-query] input').inputValue(), '');
  assert.ok(await page.locator('#' + id).isVisible());
});

test('search on a Thai article keeps English instructions and native editing keys', async t => {
  const page = await open(t, '/th/blog/the-common-language-of-knowledge/');
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox', { name: 'Universal search' });
  await input.fill('AI');
  await page.locator('.search-result').first().waitFor();
  assert.equal(await input.evaluate(el => el.closest('[lang]').lang), 'en');
  // Use the platform's line-editing shortcuts while focus stays in the query.
  const mac = process.platform === 'darwin';
  await input.press(mac ? 'Meta+ArrowLeft' : 'Home');
  assert.equal(await input.evaluate(el => el.selectionStart), 0);
  await input.press(mac ? 'Meta+Shift+ArrowRight' : 'Shift+End');
  assert.equal(await input.evaluate(el => el.selectionEnd - el.selectionStart), 2);

  // Once navigating results, Home and End belong to the grid on every platform.
  await input.press('ArrowDown');
  await input.press('End');
  assert.equal(
    await input.getAttribute('aria-activedescendant'),
    await page.getByRole('row').last().getAttribute('id')
  );
  await input.press('Home');
  assert.equal(
    await input.getAttribute('aria-activedescendant'),
    await page.getByRole('row').first().getAttribute('id')
  );
});
