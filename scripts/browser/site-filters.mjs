import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture, open } from './site.mjs';
test('Search First pairs language with sort and the live count with search', async t => {
  const page = await open(t, '/blog/?lang=en');
  const track = page.locator('.segmented-control:has([data-locale])');
  const english = track.getByRole('button', { name: 'English' });
  const thai = track.getByRole('button', { name: 'ภาษาไทย' });
  for (const width of [1440, 960, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const box = await track.boundingBox();
    assert.ok(box.width <= 96);
    const icons = page.locator('.archive-switch > svg[aria-hidden="true"]');
    assert.equal(await icons.count(), 2);
    const orderIcon = await icons.last().boundingBox();
    assert.ok(box.x + box.width <= orderIcon.x);
    const search = await page.locator('[data-listing-query]').boundingBox();
    const title = await page.locator('.page-title').boundingBox();
    const count = await page.locator('[data-results-count]').boundingBox();
    const toggle = await page.locator('[data-toggle-filters]').boundingBox();
    const sort = await page.locator('.archive-sort').boundingBox();
    assert.ok(count.x >= search.x + search.width);
    assert.ok(Math.abs(count.y + count.height / 2 - search.y - search.height / 2) < 2);
    assert.ok(sort.y + sort.height <= search.y);
    assert.ok(Math.abs(box.y - sort.y) < 2);
    assert.ok(orderIcon.x < sort.x + sort.width && sort.x + sort.width <= width);
    if (width >= 960) {
      assert.ok(Math.abs(toggle.y - search.y) < 2);
      assert.ok(Math.abs(toggle.height - search.height) < 2);
      assert.ok(Math.abs(title.y + title.height / 2 - sort.y - sort.height / 2) < 2);
      const results = await page.locator('.archive-results').boundingBox();
      const topics = await page.locator('[data-topic-query]').boundingBox();
      const selected = await page.locator('[data-topic=""]').boundingBox();
      const lead = await page.locator('[data-featured-list]').boundingBox();
      assert.ok(Math.abs(topics.x - title.x) < 2);
      assert.ok(Math.abs(topics.x - selected.x) < 2);
      assert.ok(Math.abs(topics.width - selected.width) < 2);
      assert.ok(Math.abs(topics.y - lead.y) < 2);
      assert.ok(Math.abs(search.x - results.x) < 2);
      assert.ok(Math.abs(toggle.width - topics.width) < 2);
      assert.ok(Math.abs(count.x + count.width - results.x - results.width) < 2);
    } else {
      assert.ok(title.x + title.width < toggle.x);
      assert.ok(toggle.y + toggle.height <= box.y);
      assert.ok(search.width >= width - 120);
    }
    for (const button of [english, thai]) {
      const bounds = await button.boundingBox();
      assert.ok(bounds.width >= 44 && bounds.height >= 44);
    }
  }
  assert.equal(await english.innerText(), 'EN');
  assert.equal(await thai.innerText(), 'ไทย');
  await thai.press('Enter');
  await track.locator('[aria-pressed=true][data-locale=th]').waitFor();
  assert.equal(await english.getAttribute('aria-pressed'), 'false');
});

test('archive reveals each switch independently on hover and keyboard focus', async t => {
  const page = await open(t, '/blog/?lang=en');
  const english = page.locator('[data-locale=en]');
  const thai = page.locator('[data-locale=th]');
  const newest = page.locator('[data-order=newest]');
  const oldest = page.locator('[data-order=oldest]');
  const opacity = button => button.evaluate(el => getComputedStyle(el).opacity);
  const search = page.locator('[data-listing-query]');
  const before = await search.boundingBox();
  const language = await english.boundingBox();
  const order = await newest.boundingBox();
  const results = await page.locator('.archive-results').boundingBox();
  assert.ok(Math.abs(order.x + order.width - results.x - results.width) <= 5);
  const orderIcon = await page.locator('.archive-switch > svg').last().boundingBox();
  const gap = orderIcon.x - (language.x + language.width);
  assert.ok(gap >= 16 && gap <= 32);
  assert.equal(await opacity(thai), '0');
  assert.equal(await opacity(oldest), '0');
  await newest.hover();
  assert.deepEqual(await newest.boundingBox(), order);
  assert.ok((await oldest.boundingBox()).x < order.x);
  assert.equal(await opacity(oldest), '1');
  assert.equal(await opacity(thai), '0');
  await oldest.click();
  await page.mouse.move(0, 0);
  assert.equal(await opacity(newest), '0');
  assert.equal(await opacity(oldest), '1');
  assert.deepEqual(await english.boundingBox(), language);
  assert.deepEqual(await oldest.boundingBox(), order);
  assert.deepEqual(await search.boundingBox(), before);
  await page.locator('[data-toggle-filters]').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Shift+Tab');
  assert.ok(await english.evaluate(el => el.matches(':focus-visible')));
  assert.equal(await opacity(thai), '1');
  await page.keyboard.press('Tab');
  assert.ok(await thai.evaluate(el => el.matches(':focus-visible')));
  await page.keyboard.press('Tab');
  assert.equal(await opacity(thai), '0');
  assert.equal(await opacity(newest), '1');
  await page.keyboard.press('Enter');
  assert.equal(await newest.getAttribute('aria-pressed'), 'true');
});

test('wide touchscreens show both archive choices without hover', async t => {
  const page = await open(t, '/blog/?lang=en', 1280, { hasTouch: true });
  for (const button of await page.locator('.archive-switch button').all()) {
    assert.equal(await button.evaluate(el => getComputedStyle(el).opacity), '1');
  }
  await page.locator('[data-order=oldest]').tap();
  assert.equal(await page.locator('[data-order=oldest]').getAttribute('aria-pressed'), 'true');
});

test('archive controls use the shared springs and respect motion changes', async t => {
  const page = await open(t, '/blog/?lang=en', 1280, { reducedMotion: 'no-preference' });
  const timing = (selector, pseudo) =>
    page
      .locator(selector)
      .first()
      .evaluate((element, pseudo) => {
        const style = getComputedStyle(element, pseudo);
        return [style.transitionDuration, style.transitionTimingFunction];
      }, pseudo);
  const spring = await timing('.segmented-control:has([data-locale])', '::before');
  assert.equal(spring[0], '0.24s');
  assert.match(spring[1], /^linear\(.*1\.02/);
  const cover = await timing('.blog-card .card-cover');
  assert.equal(cover[0], '0.3s');
  assert.match(cover[1], /^linear\(/);
  assert.doesNotMatch(cover[1], /1\.0[1-9]/);
  await page.locator('.segmented-control:has([data-locale])').hover();
  await page.locator('[data-locale="th"]').click();
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.segmented-control:has([data-locale])'), '::before')
        .transform === 'none'
  );
  await page.locator('[data-featured-list] [href^="/th/blog/"]').waitFor();
  assert.ok((await page.locator('[data-field=year] [role=option]').count()) > 1);
  await page.goto('/tags/');
  const sort = page.getByRole('combobox', { name: 'Sort by', exact: true });
  await sort.click();
  await page.getByRole('listbox').waitFor();
  assert.ok(await sort.evaluate(el => el === document.activeElement));
  assert.equal(await sort.getAttribute('aria-activedescendant'), null);
  assert.equal((await timing('#topic-sort > svg'))[0], '0.18s');
  assert.equal(await sort.getAttribute('aria-expanded'), 'true');
  const chevron = sort.locator(':scope > svg');
  const transform = await chevron.evaluate(async el => {
    await Promise.allSettled(el.getAnimations().map(animation => animation.finished));
    return getComputedStyle(el).transform;
  });
  assert.match(transform, /^matrix\(-1,/);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sort.click();
  const menu = page.getByRole('listbox');
  await menu.waitFor();
  assert.equal(await menu.evaluate(el => el.getAnimations().length), 0);
  assert.equal(await menu.evaluate(el => getComputedStyle(el).opacity), '1');
});

test('Search and listing dialogs blur the backdrop and dismiss on outside clicks', async t => {
  const page = await open(t, '/projects/', 1280, { reducedMotion: 'no-preference' });
  const search = page.locator('#navbar-search');
  await search.click();
  const panel = page.getByRole('dialog', { name: 'Site Search' });
  await panel.waitFor();
  assert.equal(
    await page.locator('.site-dialog-overlay').evaluate(el => getComputedStyle(el).backdropFilter),
    'blur(14px)'
  );
  await page.mouse.click(10, 10);
  await panel.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'navbar-search');
  const trigger = page.locator('button[data-details-trigger]:visible').first();
  await trigger.click();
  const details = page.locator('[data-listing-dialog]');
  await details.waitFor();
  assert.equal(
    await page.locator('.site-dialog-overlay').evaluate(el => getComputedStyle(el).backdropFilter),
    'blur(14px)'
  );
  await details.locator('h3').click();
  assert.ok(await details.isVisible());
  await page.mouse.click(10, 10);
  await details.waitFor({ state: 'hidden' });
  await trigger.and(page.locator(':focus')).waitFor();
});

test('search takes over from card details and returns focus to the card', async t => {
  const page = await open(t, '/projects/');
  const trigger = page.locator('button[data-details-trigger]:visible').first();
  for (let i = 0; i < 2; i++) {
    await trigger.click();
    await page.getByRole('button', { name: 'Close details' }).and(page.locator(':focus')).waitFor();
    await page.keyboard.press('Control+k');
    await page
      .getByRole('combobox', { name: 'Universal search' })
      .and(page.locator(':focus'))
      .waitFor();
    assert.equal(await page.getByRole('dialog').count(), 1);
    await page.keyboard.press('Escape');
    await trigger.and(page.locator(':focus')).waitFor();
  }
});

test('detail dialogs restore focus and survive reopening during exit', async t => {
  const page = await open(t, '/projects/', 1280, { reducedMotion: 'no-preference' });
  const trigger = page.locator('button[data-details-trigger]:visible').first();
  await trigger.click();
  const dialog = page.locator('[data-listing-dialog]');
  await dialog.getByRole('button', { name: 'Close details' }).waitFor();
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), 'dialog-in');
  await page.keyboard.press('Escape');
  await page.locator('[data-listing-dialog][data-state="closed"]').waitFor();
  // Trigger the next request while the outgoing overlay still captures pointer events.
  await trigger.evaluate(el => el.click());
  await page.locator('[data-listing-dialog][data-state="open"]').waitFor();
  await dialog.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
  assert.ok(await dialog.locator('h3').first().isVisible());
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await trigger.and(page.locator(':focus')).waitFor();
});

test('long publication topics keep multi-digit counts on one line', async t => {
  const page = await open(t, '/publications/', 960);
  const row = page.locator('[data-topic="Procedural Content Generation"]');
  const count = row.locator('small');
  assert.match(await count.innerText(), /^\d{2,}$/);
  const lines = await count.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length;
  });
  assert.equal(lines, 1);
  assert.ok(await row.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('work archives keep Sort by beside the order switch with filters closed', async t => {
  const page = await open(t, '/blog/');
  assert.equal(await page.locator('[data-sort-by]').count(), 0);
  for (const path of ['/projects/', '/publications/', '/talks/']) {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.goto(path);
    await page.locator('[data-toggle-filters]').click();
    const sort = page.getByRole('group', { name: 'Sort by' });
    assert.ok(await page.getByText('Sort', { exact: true }).isVisible());
    const date = sort.getByRole('button', { name: 'Date' });
    const title = sort.getByRole('button', { name: 'Title' });
    assert.equal(await title.evaluate(el => getComputedStyle(el).opacity), '0');
    const label = await page.locator('.archive-sort-label').boundingBox();
    assert.ok(label.x + label.width <= (await date.boundingBox()).x);
    await date.hover();
    await title.click();
    await page.getByRole('button', { name: 'A–Z', pressed: true }).waitFor();
    await date.press('Enter');
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.locator('.archive-rail').isVisible(), false);
      const field = await sort.boundingBox();
      const order = await page.locator('[data-order=newest]').boundingBox();
      assert.ok(Math.abs(field.y + field.height / 2 - order.y - order.height / 2) < 2);
      assert.ok(field.x + field.width <= order.x);
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    }
    await title.click();
    await page.getByRole('button', { name: 'A–Z', pressed: true }).waitFor();
  }
});

test('Select sorts topics and marks the active listing option', async t => {
  const page = await open(t, '/tags/', 390);
  await page.getByRole('combobox', { name: 'Sort by', exact: true }).click();
  await page.getByRole('option', { name: 'Most posts' }).click();
  const counts = await page
    .locator('[data-topic-directory] li')
    .evaluateAll(items => items.map(item => Number(item.dataset.count)));
  assert.ok(counts.length > 1);
  assert.deepEqual(
    counts,
    counts.toSorted((a, b) => b - a)
  );
  await page.goto(fixture.origin + '/projects/');
  const oldest = page.getByRole('button', { name: 'Oldest', exact: true });
  await page.locator('.archive-sort').hover();
  await oldest.press('Enter');
  assert.equal(new URL(page.url()).searchParams.get('sort'), 'oldest');
  await page.reload();
  assert.equal(await oldest.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-featured-list]').isVisible(), false);
  await page.getByRole('group', { name: 'Sort by' }).getByRole('button', { name: 'Title' }).click();
  await page.locator('.archive-sort').hover();
  await page.getByRole('button', { name: 'Z–A', exact: true }).click();
  assert.equal(new URL(page.url()).searchParams.get('sort'), 'title-za');
  await page.reload();
  await page.getByRole('button', { name: 'Z–A', pressed: true }).waitFor();
  await page.locator('[data-clear-all]').click();
  await page.getByRole('button', { name: 'Newest', pressed: true }).waitFor();
  assert.equal(await page.locator('[data-featured-list]').isVisible(), true);
});

test('blog date switch changes order directly and keeps the archive controls in place', async t => {
  const page = await open(t, '/blog/?lang=en', 390);
  const group = page.getByRole('group', { name: 'Sort results' });
  const newest = group.getByRole('button', { name: 'Newest' });
  const oldest = group.getByRole('button', { name: 'Oldest' });
  const before = await newest.boundingBox();
  await oldest.click();
  assert.equal(await oldest.getAttribute('aria-pressed'), 'true');
  assert.equal(await newest.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(await newest.boundingBox(), before);
  assert.equal(await page.locator('[data-featured-list]').isVisible(), false);
  await newest.press('Space');
  assert.equal(await page.locator('[data-featured-list]').isVisible(), true);
  assert.ok(!new URL(page.url()).searchParams.has('sort'));
});

test('archive filters and cards keep their positions while the controller loads', async t => {
  const page = await open(t, '/');
  const layout = () =>
    page.evaluate(() => {
      const selectors = [
        '[data-listing-query]',
        '.archive-rail',
        '[data-topic-query]',
        '[data-topics]',
        '.archive-filter-groups',
        '[data-featured-list] > li',
        '[data-grid-list] > li',
      ];
      return [
        document.querySelector('[data-toggle-filters]').innerText,
        ...selectors.map(selector => {
          const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
          return [selector, ...[x, y, width, height].map(Math.round)];
        }),
      ];
    });
  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const kind of ['blog', 'projects', 'publications', 'talks']) {
      // Let the document finish loading before running the archive module.
      // Holding the network request open can also block font readiness in WebKit.
      let controller;
      await page.route(
        '**/_astro/Archive.astro*.js',
        route => {
          controller = route.request().url();
          return route.fulfill({ contentType: 'text/javascript', body: '' });
        },
        { times: 1 }
      );
      await page.goto('/' + kind + '/');
      await page.evaluate(() => document.fonts.ready);
      assert.ok(controller);
      assert.equal(await page.locator('[data-static-listing][data-initialized]').count(), 0);
      const before = await layout();
      await page.addScriptTag({ type: 'module', url: controller + '?delayed' });
      await page.locator('[data-static-listing][data-initialized]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.deepEqual(await layout(), before, kind + ' at ' + width);
    }
  }
});

test('publication details load only on demand and can retry a failed request', async t => {
  const page = await open(t, '/publications/');
  const card = page.locator('[data-featured-list] [data-listing-item]');
  const trigger = card.locator('[data-details-trigger]');
  const template = card.locator('template[data-details-src]');
  assert.equal(await template.evaluate(el => el.content.childElementCount), 0);
  const src = await template.getAttribute('data-details-src');
  assert.equal(
    await page.evaluate(
      url => performance.getEntriesByName(new URL(url, location).href).length,
      src
    ),
    0
  );
  let requests = 0;
  await page.route(src, route =>
    ++requests === 1 ? route.fulfill({ status: 503 }) : route.continue()
  );
  await trigger.click();
  await card.locator('[data-details-error]').waitFor();
  await trigger.click();
  const dialog = page.locator('[data-listing-dialog]');
  await dialog.getByRole('heading', { name: 'Abstract' }).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await trigger.click();
  await dialog.getByRole('heading', { name: 'Abstract' }).waitFor();
  assert.equal(requests, 2);
});

test('card hover prepares the dialog and shares the pending request with a click', async t => {
  const page = await open(t, '/publications/');
  const card = page.locator('[data-featured-list] [data-listing-item]');
  const src = await card.locator('template').getAttribute('data-details-src');
  const trigger = card.locator('[data-details-trigger]');
  const dialog = page.locator('[data-listing-dialog]');
  const pending = Promise.withResolvers();
  let requests = 0;
  await page.route(src, async route => {
    requests++;
    await pending.promise;
    await route.continue();
  });
  const started = page.waitForRequest(src);
  try {
    await trigger.hover();
    await started;
    assert.equal(await dialog.count(), 0);
    await trigger.click();
  } finally {
    pending.resolve();
  }
  await dialog.getByRole('heading', { name: 'Abstract' }).waitFor();
  assert.equal(requests, 1);
});

test('failed hover stays silent and the first click retries', async t => {
  const page = await open(t, '/projects/');
  const card = page.locator('[data-featured-list] [data-listing-item]');
  const src = await card.locator('template').getAttribute('data-details-src');
  await page.route(src, route => route.fulfill({ status: 503 }), { times: 1 });
  const failed = page.waitForResponse(src);
  await card.locator('.card-art').hover();
  assert.equal((await failed).status(), 503);
  assert.equal(await card.locator('[data-details-error]').count(), 0);
  await card.locator('[data-details-trigger]').click();
  await page.locator('[data-listing-dialog]').waitFor();
});

test('scrolling past a card cancels hover and keyboard focus warms it', async t => {
  const page = await open(t, '/talks/');
  const card = page.locator('[data-featured-list] [data-listing-item]');
  const trigger = card.locator('[data-details-trigger]');
  const src = await card.locator('template').getAttribute('data-details-src');
  let requests = 0;
  await page.route(src, route => {
    requests++;
    return route.continue();
  });
  await trigger.evaluate(el => {
    el.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }));
    window.dispatchEvent(new Event('scroll'));
  });
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  );
  assert.equal(requests, 0);
  const ready = page.waitForResponse(src);
  await page.keyboard.press('Tab');
  await trigger.focus();
  await ready;
  await page.waitForFunction(
    () => document.querySelector('[data-featured-list] template').content.childElementCount > 0
  );
  assert.equal(await page.locator('[data-listing-dialog]').count(), 0);
  await trigger.press('Enter');
  await page.locator('[data-listing-dialog]').waitFor();
  assert.equal(requests, 1);
});

test('touch archives prepare visible cards after scrolling and reuse details on tap', async t => {
  const page = await open(t, '/', 390, { hasTouch: true });
  const requests = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/_astro/details-')) requests.push(path);
  });
  await page.goto('/publications/');
  const card = page.locator('[data-grid-list] [data-listing-item]').last();
  const trigger = card.locator('[data-details-trigger]');
  const src = await card.locator('template').getAttribute('data-details-src');
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  );
  assert.ok(requests.length <= 2);
  assert.ok(!requests.includes(src));
  const initial = requests.length;
  // The button may have no layout yet inside a content-visibility: auto item.
  await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await card.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    url =>
      document.querySelector(`template[data-details-src="${url}"]`).content.childElementCount > 0,
    src
  );
  assert.ok(requests.length - initial <= 2);
  assert.equal(await page.locator('[data-listing-dialog]').count(), 0);
  await trigger.tap();
  await page.locator('[data-listing-dialog]').waitFor();
  assert.equal(requests.filter(path => path === src).length, 1);
});

test('Data Saver leaves touch details on demand', async t => {
  const page = await open(t, '/', 390, { hasTouch: true });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  let requests = 0;
  await page.route('**/_astro/details-*.json', route => {
    requests++;
    return route.continue();
  });
  await page.goto('/projects/');
  const trigger = page.locator('[data-featured-list] [data-details-trigger]');
  await trigger.scrollIntoViewIfNeeded();
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  );
  assert.equal(requests, 0);
  await trigger.tap();
  await page.locator('[data-listing-dialog]').waitFor();
  assert.equal(requests, 1);
});

test('a second details selection supersedes a slow first response', async t => {
  const page = await open(t, '/projects/');
  const cards = page.locator('[data-listing-item]');
  const first = cards.first().locator('[data-details-trigger]');
  const second = cards.nth(1).locator('[data-details-trigger]');
  const src = await cards.first().locator('template').getAttribute('data-details-src');
  const held = Promise.withResolvers();
  await page.route(src, async route => {
    await held.promise;
    await route.continue();
  });
  try {
    await first.click();
    assert.equal(await first.getAttribute('aria-busy'), 'true');
    await second.click();
    await page.getByRole('dialog').waitFor();
    assert.equal(await second.getAttribute('aria-expanded'), 'true');
    assert.equal(await first.getAttribute('aria-busy'), null);
  } finally {
    held.resolve();
  }
  await page.waitForFunction(
    url =>
      document.querySelector(`template[data-details-src="${url}"]`).content.childElementCount > 0,
    src
  );
  assert.equal(await first.getAttribute('aria-expanded'), 'false');
  assert.equal(await second.getAttribute('aria-expanded'), 'true');
});
