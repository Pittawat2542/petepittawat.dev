import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open } from './site.mjs';

test('reading progress moves with normal motion', async t => {
  const page = await open(t, '/blog/the-common-language-of-knowledge/', 1280, {
    reducedMotion: 'no-preference',
  });
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await page.waitForFunction(() => {
    const bar = document.querySelector('[data-reading-progress]');
    const scale = new DOMMatrix(getComputedStyle(bar).transform).a;
    return scale > 0 && scale < 1;
  });
});

test('scroll controls work without React hydration', async t => {
  const page = await open(t, '/blog/the-common-language-of-knowledge/', 1280, {
    reducedMotion: 'reduce',
  });
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await page.locator('[data-scroll-top][data-visible="true"]').waitFor();
  const button = page.locator('[data-scroll-top]');
  assert.equal(await button.getAttribute('data-visible'), 'true');
  const progress = page.getByRole('progressbar', { name: 'Reading progress' });
  const before = Number(await progress.getAttribute('aria-valuenow'));
  assert.ok(before > 0 && before < 100, 'reading progress does not expose the current percentage');
  await page.evaluate(() => {
    const extra = document.createElement('div');
    extra.style.height = '10000px';
    extra.dataset['testExtraHeight'] = '';
    document.querySelector('main').append(extra);
  });
  await page.waitForFunction(previous => {
    const value = Number(
      document.querySelector('[data-reading-progress]').getAttribute('aria-valuenow')
    );
    return value > 0 && value < previous;
  }, before);
  await button.click();
  await page.locator('[data-scroll-top][data-visible="false"]').waitFor({ state: 'attached' });
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  assert.equal(await button.getAttribute('data-visible'), 'false');
});

test('publication citations retain author credit when filtering and restoring', async t => {
  const page = await open(t, '/publications/');
  const cards = page.locator('.publication-card');
  assert.equal(await cards.locator('[data-card-overflow-more]').count(), 0);
  const bylines = cards.locator('.publication-byline');
  assert.equal(await bylines.count(), await cards.count());
  assert.equal(await bylines.locator('strong').count(), await cards.count());

  // Filtering leaves hidden cards in place. Track the same citation by its anchor.
  const id = await page
    .locator('[data-grid-list] [data-listing-item]')
    .filter({ has: page.locator('.publication-byline__count') })
    .first()
    .getAttribute('id');
  const citation = page.locator(`[data-listing-item][id="${id}"] .publication-card`);
  const title = await citation.locator('h3').innerText();
  const authors = await citation.locator('.publication-byline').innerText();
  const query = page.locator('[data-listing-query] input');
  await query.fill(title);
  const featured = page.locator('[data-featured-list]');
  await featured.waitFor({ state: 'hidden' });
  await citation.waitFor();
  assert.equal(await citation.locator('.publication-byline').innerText(), authors);
  await query.fill('');
  await featured.waitFor();
  await page
    .locator('[data-grid-list]')
    .getByRole('heading', { name: title, exact: true })
    .waitFor();
  assert.equal(await citation.locator('.publication-byline').innerText(), authors);
});

for (const route of ['projects', 'publications', 'talks']) {
  test(`${route} details have one dialog owner and restore focus`, async t => {
    const page = await open(t, `/${route}/`);
    const trigger = page
      .locator('[data-listing-item] button[data-details-trigger]:visible')
      .first();
    await trigger.focus();
    await trigger.press('Enter');
    const dialog = page.locator('[data-listing-dialog]');
    const close = dialog.getByRole('button', { name: 'Close details' });
    await close.and(page.locator(':focus')).waitFor();
    assert.ok(await dialog.isVisible(), 'keyboard activation did not open details');
    assert.equal(await trigger.getAttribute('aria-controls'), await dialog.getAttribute('id'));
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.ok(await close.evaluate(el => el === document.activeElement));
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), 'hidden');

    await page.keyboard.press('Escape');
    await page.waitForFunction(
      el => el.getAttribute('aria-expanded') === 'false',
      await trigger.elementHandle()
    );
    await dialog.waitFor({ state: 'detached' });
    await trigger.and(page.locator(':focus')).waitFor();
    assert.ok(await trigger.evaluate(el => el === document.activeElement));
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), 'hidden');

    await trigger.click();
    await close.click();
    await dialog.waitFor({ state: 'detached' });
    await trigger.click();
    await close.waitFor();
    await page.mouse.click(2, 2);
    await dialog.waitFor({ state: 'detached' });

    const link = page.locator('[data-listing-item] a:not([data-details-trigger])').first();
    const canceled = await link.evaluate(el => {
      let prevented;
      document.addEventListener(
        'click',
        event => {
          prevented = event.defaultPrevented;
          event.preventDefault();
        },
        { once: true }
      );
      el.click();
      return prevented;
    });
    assert.equal(canceled, false);
    assert.equal(await dialog.isVisible(), false);

    const card = page.locator('[data-featured-list] .media-card');
    assert.equal(await card.getAttribute('role'), null);
    assert.equal(await card.locator('a[data-details-trigger]').count(), 0);
    const details = card.getByRole('button', { name: /^View details/i });
    assert.ok(await details.isVisible(), 'missing explicit details button');
    await details.press('Space');
    await close.waitFor();
    await page.keyboard.press('Escape');
  });
}

test('publication deep links open the correct item', async t => {
  const page = await open(t, '/publications/');
  const id = await page.locator('[data-grid-list] [data-listing-item]').first().getAttribute('id');
  await page.goto(`/publications/?q=unmatched#${id}`);
  const dialog = page.locator('[data-listing-dialog]');
  await dialog.waitFor();
  assert.equal(
    await dialog.locator('h3').innerText(),
    await page.locator(`[id="${id}"] h3`).first().innerText()
  );
  assert.ok(await page.locator(`[id="${id}"]`).isVisible());
  await page.keyboard.press('Escape');
});

test('empty results can broaden the year without losing the search', async t => {
  const page = await open(t, '/blog/?lang=en&q=flutter&year=1900&sort=oldest');
  const action = page.locator('[data-all-years]');
  await action.waitFor();
  const expected = parseInt(await page.locator('[data-year-count]').innerText(), 10);
  await action.click();
  const params = new URL(page.url()).searchParams;
  assert.equal(params.has('year'), false);
  assert.equal(params.get('q'), 'flutter');
  assert.equal(params.get('sort'), 'oldest');
  assert.equal(await page.locator('[data-listing-item]:not([hidden])').count(), expected);
});

test('listing filtering, sorting, tags, and URL state survive reload', async t => {
  const page = await open(t, '/projects/');
  const input = page.locator('[data-listing-query] input');
  await input.fill('zzzz-unmatched');
  await page.locator('[data-listing-empty]').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('q'), 'zzzz-unmatched');
  await page.reload();
  assert.equal(await input.inputValue(), 'zzzz-unmatched');
  await page.locator('[data-reset-results]').click();
  assert.equal(await input.inputValue(), '');

  await page.locator('[data-topic]:not([data-topic=""])').first().click();
  await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
  assert.ok(new URL(page.url()).searchParams.has('tag'));
  await page.locator('[data-clear-all]').click();
  await page.locator('[data-featured-list]').waitFor();

  await page.locator('.archive-sort').hover();
  await page.getByRole('button', { name: 'Oldest', exact: true }).click();
  await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
  const dates = await page
    .locator('[data-listing-item]:not([hidden])')
    .evaluateAll(nodes => nodes.map(node => JSON.parse(node.dataset['meta']).date));
  assert.ok(dates.every((date, i) => !i || date >= dates[i - 1]));

  await page.locator('[data-more-topics]').click();
  await page.locator('[data-topic="Medical"]').click();
  assert.ok(new URL(page.url()).searchParams.has('tag'));
  await page.keyboard.press('Escape');
  await page.locator('[data-clear-all]:visible').first().click();
  assert.equal(new URL(page.url()).searchParams.has('tag'), false);

  await page.goto('/tags/ai/');
  const tags = await page
    .locator('[data-listing-item]:not([hidden])')
    .evaluateAll(nodes => nodes.map(node => JSON.parse(node.dataset['meta']).tags));
  assert.ok(tags.length > 0 && tags.every(values => values.includes('AI')));
  await page.locator('[data-clear-all]:visible').first().click();
  await page.waitForURL(url => url.pathname === '/blog/', { timeout: 3000 });
  await page.reload();
  assert.equal(await page.locator('h1').innerText(), 'Blog');
  assert.ok((await page.locator('[data-listing-item]:not([hidden])').count()) > tags.length);
});

test('language switching preserves featured presentation and URL preference', async t => {
  const page = await open(t, '/blog/?lang=en');
  await page.locator('.segmented-control:has([data-locale])').hover();
  await page.locator('[data-locale="th"]').click();
  await page.waitForFunction(
    () =>
      new URL(location.href).searchParams.get('lang') === 'th' &&
      document.querySelector('[data-locale-status]').hidden
  );
  assert.equal(await page.locator('[data-featured-list] .blog-card--featured-essay').count(), 1);
  assert.match(
    await page.locator('[data-featured-list] .blog-card').getAttribute('href'),
    /^\/th\/blog\//
  );

  await page.locator('[data-locale="en"]').click();
  await page.waitForFunction(() => new URL(location.href).searchParams.get('lang') === 'en');
  await page.reload();
  assert.match(
    await page.locator('[data-featured-list] .blog-card').getAttribute('href'),
    /^\/blog\//
  );

  const title = await page.locator('[data-grid-list] [data-listing-item] h3').first().innerText();
  await page.locator('[data-listing-query] input').fill(title);
  await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
  await page
    .locator('[data-grid-list]')
    .getByRole('heading', { name: title, exact: true })
    .waitFor();
  assert.equal(await page.locator('.blog-card--featured-essay:visible').count(), 0);

  await page.locator('[data-listing-query] input').fill('');
  await page.locator('[data-featured-list]').waitFor();
  await page
    .locator('[data-grid-list]')
    .getByRole('heading', { name: title, exact: true })
    .waitFor();
  assert.equal(await page.locator('[data-grid-list] .blog-card--featured-essay').count(), 0);
});

async function openSearchModal(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open search' }).click();
  await page.getByRole('link', { name: 'Home', exact: true }).waitFor();
  return page
    .getByRole('combobox', { name: 'Universal search' })
    .or(page.getByRole('searchbox', { name: 'Universal search' }));
}

test('search filter owns Enter', async t => {
  const page = await open(t, '/', 1440);
  await openSearchModal(page);
  const filter = page.getByRole('combobox', { name: 'Filters', exact: true });
  await filter.press('Enter');
  await page.keyboard.press('b');
  await page.keyboard.press('Enter');
  await page.getByRole('option', { name: /^Blog \d/, selected: true }).waitFor({ timeout: 2000 });
  assert.equal(new URL(page.url()).pathname, '/');
});

test('search opens only displayed results and supports more', async t => {
  const page = await open(t, '/', 1440);
  const origin = new URL(page.url()).origin;
  await page.context().route(
    url => url.origin !== origin,
    route =>
      route.request().isNavigationRequest()
        ? route.fulfill({ contentType: 'text/html', body: '<title>External destination</title>' })
        : route.fallback()
  );
  const matchesDestination = href => {
    const expected = new URL(href, origin);
    const normalize = path => path.replace(/\/$/, '');
    return url =>
      url.origin === expected.origin &&
      normalize(url.pathname) === normalize(expected.pathname) &&
      url.search === expected.search &&
      url.hash === expected.hash;
  };

  const input = await openSearchModal(page);
  await input.fill('a');
  const options = page.getByRole('row');
  await options.first().waitFor();
  const selected = async (count, field = input) => {
    await page.waitForFunction(
      expected => document.querySelectorAll('#site-search-results [role=row]').length === expected,
      count,
      { timeout: 2500 }
    );
    await field.press('ArrowDown');
    await field.press('End');
    const id = await field.getAttribute('aria-activedescendant');
    assert.ok(id && id === (await options.last().getAttribute('id')));
    assert.equal(await options.last().getAttribute('aria-selected'), 'true');
    return options.last().getByRole('link').getAttribute('href');
  };

  const firstDestination = await selected(50);
  assert.ok(await page.getByText(/^50 of \d+ results$/).isVisible());
  await page.getByRole('button', { name: 'Show more' }).click();
  const destination = await selected(100);
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229 });
  assert.equal(page.url(), origin + '/');
  await input.press('Enter');
  await page.waitForURL(matchesDestination(destination), { timeout: 7500 });

  const modified = await openSearchModal(page);
  await modified.fill('a');
  await selected(50, modified);
  const [popup] = await Promise.all([page.waitForEvent('popup'), modified.press('Control+Enter')]);
  await popup.waitForURL(matchesDestination(firstDestination), { timeout: 7500 });
  await popup.close();
  assert.equal(page.url(), origin + '/');

  const narrowed = await openSearchModal(page);
  await narrowed.fill('a');
  await page.getByRole('button', { name: 'Show more' }).click();
  await narrowed.fill('common language of knowledge');
  const rowCount = await options.count();
  assert.ok(rowCount > 0 && rowCount < 50);
  assert.equal(
    await narrowed.getAttribute('aria-activedescendant'),
    await options.first().getAttribute('id')
  );
  await narrowed.fill('zzzxqvnomatches');
  await narrowed.press('Enter');
  assert.equal(page.url(), origin + '/');
  assert.equal(await narrowed.getAttribute('aria-activedescendant'), null);
});

test('mobile menu keeps focus visible', async t => {
  const page = await open(t, '/', 390);
  const toggle = page.locator('#menu-toggle');
  const links = page.locator('#mobile-menu a');
  const focused = locator => locator.evaluate(el => document.activeElement === el);
  await toggle.press('Enter');
  await page.locator('#mobile-menu a:focus').waitFor();
  assert.ok(await focused(links.first()));
  await page.keyboard.press('Shift+Tab');
  assert.ok(await focused(toggle));
  await page.keyboard.press('Shift+Tab');
  assert.ok(await focused(links.last()));
  await page.keyboard.press('Tab');
  assert.ok(await focused(toggle));
  await page.keyboard.press('Tab');
  assert.ok(await focused(links.first()));
  await page.keyboard.press('Escape');
  assert.ok((await focused(toggle)) && (await toggle.getAttribute('aria-expanded')) === 'false');

  await toggle.click();
  await page.locator('#mobile-menu a:focus').waitFor();
  await page.keyboard.press('Control+k');
  await page.getByRole('dialog', { name: 'Site Search' }).waitFor();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await page.keyboard.press('Escape');

  await toggle.click();
  await page.locator('#mobile-menu a:focus').waitFor();
  await page.setViewportSize({ width: 960, height: 844 });
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute('href') === '/blog/' &&
      document.activeElement.closest('#nav-list')
  );
  assert.ok(await page.evaluate(() => !document.documentElement.style.overflow));
});

test('mobile archive titles and homepage work links fit the first screen', async t => {
  const page = await open(t, '/', 390);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of [
      '/',
      '/blog/?lang=en',
      '/blog/?lang=th',
      '/projects/',
      '/publications/',
      '/talks/',
    ]) {
      await page.goto(route);
      if (route.endsWith('lang=th')) {
        await page.waitForFunction(() =>
          document.querySelector('[data-featured-list] a[href^="/th/blog/"]')
        );
      }
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const target =
        route === '/'
          ? page.locator('main a').first()
          : page.locator('[data-featured-list] h3').first();
      const box = await target.boundingBox();
      if (width === 390) {
        assert.ok(
          box && box.y + box.height <= 844,
          `${route} title/link starts below first screen`
        );
      }
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth === innerWidth),
        true,
        `${route} overflows at ${width}px`
      );
    }
  }
});
