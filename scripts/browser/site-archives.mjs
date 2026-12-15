import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, search } from './site.mjs';
test('archive page selections open a complete listing with mouse or keyboard', async t => {
  const page = await open(t, '/');
  for (const title of ['Publications', 'Projects', 'Talks']) {
    const input = await search(page, title);
    const first = page.getByRole('row').first().getByRole('link');
    await first.waitFor();
    const path = '/' + title.toLowerCase() + '/';
    assert.equal(await first.getAttribute('href'), path);
    if (title === 'Projects') await first.click();
    else await input.press('Enter');
    await page.waitForURL(url => url.pathname === path && !url.search);
    await page.locator('[data-static-listing][data-initialized]').waitFor();
    assert.equal(await page.locator('[data-listing-item][hidden]').count(), 0);
  }
});

test('bare hashtag suggests tags without selecting unrelated articles', async t => {
  const page = await open(t, '/');
  await search(page, '#');
  await page.getByRole('dialog').getByRole('status').filter({ hasText: /tags/ }).waitFor();
  assert.ok(await page.getByRole('button', { name: /^#AI\b/i }).count());
  assert.equal(await page.getByRole('row').count(), 0);
});

test('exact page names outrank fuzzy matches in Thai archives', async t => {
  const page = await open(t, '/blog/?lang=th', 390);
  await page.locator('[data-featured-list] [href^="/th/blog/"]').waitFor();
  await search(page, 'Talks');
  assert.equal(
    await page.getByRole('row').first().getByRole('link').getAttribute('href'),
    '/talks/'
  );
});

test('archive sidebar collapses independently of mobile filters and preserves state', async t => {
  const page = await open(t, '/projects/');
  const rail = page.locator('.archive-rail');
  const toggle = page.locator('[data-toggle-filters]');
  const lead = page.locator('[data-featured-list]');
  const cards = page.locator('[data-grid-list] > li');
  const left = await rail.boundingBox();
  assert.ok(left.x + left.width <= (await lead.boundingBox()).x);
  assert.equal((await cards.first().boundingBox()).y, (await cards.nth(1).boundingBox()).y);
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  const width = (await lead.boundingBox()).width;
  await toggle.press('Enter');
  assert.equal(await rail.isVisible(), false);
  assert.ok((await lead.boundingBox()).width > width);
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await toggle.press('Space');
  await rail.waitFor();
  await page.getByRole('combobox', { name: 'Filter by year' }).click();
  await page.getByRole('option', { name: '2026' }).click();
  assert.equal(
    await page.locator('[data-topic=""] small').innerText(),
    String(await page.locator('[data-listing-item]:not([hidden])').count())
  );
  assert.equal(await lead.isVisible(), false);
  await toggle.click();
  assert.equal(await rail.isVisible(), false);
  await page.locator('[data-remove-key=year]').waitFor();
  await toggle.click();
  assert.equal(await page.locator('#listing-year').textContent(), '2026');
  await toggle.click();
  await page.locator('[data-clear-all]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await rail.isVisible(), false);
  await toggle.click();
  await rail.locator('[data-topic="Web"]').click();
  assert.equal(await rail.isVisible(), false);
  assert.equal(await toggle.evaluate(el => document.activeElement === el), true);
  assert.equal(new URL(page.url()).searchParams.get('tag'), 'Web');
  const webCount = await page.locator('[data-listing-item]:not([hidden])').count();
  assert.ok(webCount > 0);
  assert.equal(await page.locator('[data-results-count]').innerText(), `${webCount} projects`);
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  await page.setViewportSize({ width: 1320, height: 900 });
  await page.getByRole('button', { name: /Show filters/ }).click();
  await rail.waitFor();
  assert.equal(await rail.locator('[data-topic="Web"]').getAttribute('aria-pressed'), 'true');
});

for (const [route, field, labels, values] of [
  ['/projects/', 'type', ['Open Source', 'Research'], ['open source', 'research']],
  ['/publications/', 'type', ['Journal', 'Preprint'], ['journal', 'preprint']],
  [
    '/talks/',
    'audience',
    ['1st Year CS Students', 'FOSSASIA Summit 2026'],
    ['1st Year CS students', 'FOSSASIA Summit 2026'],
  ],
]) {
  test(route + ' multi-select keeps original values and removes one choice at a time', async t => {
    const page = await open(t, route);
    const name = 'Filter by ' + field;
    const trigger = page.getByRole('combobox', { name });
    const menu = page.getByRole('listbox', { name });
    await trigger.click();
    for (const label of labels)
      await menu.getByRole('option', { name: label, exact: true }).click();
    await trigger.press('Escape');
    assert.deepEqual(new URL(page.url()).searchParams.getAll(field), values);
    await page.reload();
    await page.locator('[data-static-listing][data-initialized]').waitFor();
    const visible = () =>
      page
        .locator('[data-listing-item]:not([hidden])')
        .evaluateAll(
          (nodes, key) =>
            [...new Set(nodes.map(node => JSON.parse(node.dataset.meta).fields[key]))].sort(),
          field
        );
    assert.deepEqual(await visible(), [...values].sort());
    await page.getByRole('button', { name: 'Remove ' + field + ' ' + labels[0] }).click();
    assert.deepEqual(await visible(), values.slice(1));
    await page.locator('[data-clear-all]').click();
    assert.equal(new URL(page.url()).searchParams.has(field), false);
  });
}

test('talk modes and venues are separate filters', async t => {
  const page = await open(t, '/talks/');
  await page.getByRole('combobox', { name: 'Filter by mode' }).click();
  const menu = page.getByRole('listbox', { name: 'Filter by mode' });
  await menu.waitFor();
  assert.deepEqual(await menu.getByRole('option').allTextContents(), [
    'All modes',
    'Hybrid',
    'On-site',
    'Online',
  ]);
  await menu.getByRole('option', { name: 'On-site' }).click();
  await page.getByRole('combobox', { name: 'Filter by venue' }).click();
  await page.getByRole('option', { name: 'SIT, KMUTT' }).click();
  assert.equal(await page.locator('[data-listing-item]:not([hidden])').count(), 2);
  assert.equal(new URL(page.url()).searchParams.get('venue'), 'SIT, KMUTT');
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'on-site');
});

test('first archive Select click opens even when the browser leaves focus on main', async t => {
  const page = await open(t, '/talks/');
  for (const field of ['mode', 'year']) {
    const name = 'Filter by ' + field;
    const trigger = page.getByRole('combobox', { name });
    const menu = page.getByRole('listbox', { name });
    await page.locator('main').focus();
    // Reproduce WebKit's button click behavior in Chromium.
    await trigger.evaluate(button => {
      button.addEventListener('mousedown', event => event.preventDefault(), { once: true });
    });
    await trigger.click();
    await menu.waitFor();
    assert.ok(await trigger.evaluate(button => button === document.activeElement));
    await trigger.press('Escape');
    await menu.waitFor({ state: 'hidden' });
  }
});

test('archive years combine, survive reload and clear independently', async t => {
  const page = await open(t, '/projects/');
  const years = page.getByRole('combobox', { name: 'Filter by year' });
  const menu = page.getByRole('listbox', { name: 'Filter by year' });
  await years.click();
  await menu.getByRole('option', { name: '2026' }).click();
  await menu.getByRole('option', { name: '2025' }).click();
  assert.equal(await menu.getByRole('option', { selected: true }).count(), 2);
  await years.press('Escape');
  assert.deepEqual(new URL(page.url()).searchParams.getAll('year'), ['2026', '2025']);
  await page.reload();
  await page.locator('[data-static-listing][data-initialized]').waitFor();
  assert.equal(await page.locator('[data-remove-key=year]').count(), 2);
  const visibleYears = () =>
    page
      .locator('[data-listing-item]:not([hidden])')
      .evaluateAll(nodes => [
        ...new Set(nodes.map(node => JSON.parse(node.dataset.meta).fields.year)),
      ]);
  assert.deepEqual(await visibleYears(), ['2026', '2025']);
  await years.click();
  await menu.waitFor();
  assert.equal(await menu.getByRole('option', { selected: true }).count(), 2);
  await years.press('Escape');
  await page.getByRole('button', { name: 'Remove year 2026' }).click();
  assert.deepEqual(await visibleYears(), ['2025']);
  assert.deepEqual(new URL(page.url()).searchParams.getAll('year'), ['2025']);
  await page.locator('[data-clear-all]').click();
  await years.getByText('All years').waitFor();
  assert.ok(!new URL(page.url()).searchParams.has('year'));
  await page.locator('[data-featured-list]').waitFor();
});

test('archive, tag and universal search share the approved field', async t => {
  const page = await open(t, '/projects/');
  async function checkField(selector, height, placeholderOpacity = '0') {
    const field = page.locator(selector + ' .glass-input');
    const input = field.locator('input');
    await input.hover();
    const [border, shadow] = await field.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.border, style.boxShadow];
    });
    assert.notEqual(shadow, 'none');
    await input.focus();
    assert.deepEqual(
      await field.evaluate(el => {
        const style = getComputedStyle(el);
        return [
          el.offsetHeight,
          style.border,
          style.boxShadow,
          style.outlineStyle,
          getComputedStyle(el.querySelector('input'), '::placeholder').opacity,
        ];
      }),
      [height, border, shadow, 'none', placeholderOpacity]
    );
    assert.ok(await field.evaluate(el => parseFloat(getComputedStyle(el).paddingInlineStart) > 0));
    assert.match(await field.evaluate(el => getComputedStyle(el).backdropFilter), /blur\(/);
  }
  await checkField('[data-listing-query]', 46);
  await checkField('[data-topic-query]', 46);
  await page.keyboard.press('Escape');
  const query = await search(page, '#');
  await checkField('[role="dialog"]', 46);
  await page.locator('[role="dialog"] .glass-input .lucide-tag').waitFor();
  await page.getByRole('dialog').getByRole('button', { name: 'Clear search', exact: true }).click();
  assert.equal(await query.inputValue(), '');
  assert.ok(await query.evaluate(el => el === document.activeElement));
});

test('topic search covers the entire archive and All topics expands inline', async t => {
  const page = await open(t, '/projects/');
  const search = page.getByRole('searchbox', { name: 'Search topics' });
  const more = page.locator('[data-more-topics]');
  const rows = page.locator('[data-topic]:not([data-topic=""])');
  const all = await page
    .locator('[data-listing-item]')
    .evaluateAll(items =>
      [...new Set(items.flatMap(item => JSON.parse(item.dataset.meta).tags))].sort((a, b) =>
        a.localeCompare(b)
      )
    );
  assert.equal(await rows.count(), 7);
  assert.equal(await page.locator('[data-topic="Medical"]').count(), 0);
  await search.fill('MEDIC');
  assert.deepEqual(await rows.evaluateAll(nodes => nodes.map(n => n.dataset.topic)), ['Medical']);
  assert.equal(
    await page.locator('[data-results-count]').textContent(),
    `${await page.locator('[data-listing-item]:not([hidden])').count()} projects`
  );
  await search.fill('not-a-real-topic');
  await page.getByText('No matching topics').waitFor();
  await page.locator('[data-topic-query] [data-clear-query]').click();
  await more.click();
  assert.deepEqual(await rows.evaluateAll(nodes => nodes.map(n => n.dataset.topic)), all);
  await more.click();
  assert.equal(await rows.count(), 7);
});
test('topic search stays anchored when active filters wrap and clear', async t => {
  const page = await open(t, '/blog/?lang=en', 960);
  const search = page.locator('[data-topic-query] input');
  const position = await search.boundingBox();
  const badge = page.locator('[data-active-count]');
  const topics = await page
    .locator('[data-topic]:not([data-topic=""])')
    .evaluateAll(nodes => nodes.map(node => node.dataset.topic));
  for (const topic of topics) {
    await page.locator('[data-topic="' + topic + '"]').click();
    assert.deepEqual(await search.boundingBox(), position);
  }
  assert.ok((await page.locator('[data-active-chips]').boundingBox()).height > 44);
  assert.equal(await badge.getAttribute('data-variant'), 'minimal');
  assert.equal(await badge.innerText(), String(topics.length));
  await page.locator('[data-clear-all]').click();
  assert.deepEqual(await search.boundingBox(), position);
  assert.equal(await badge.isVisible(), false);
});

test('All topics responds to taps across the full row on mobile', async t => {
  const page = await open(t, '/blog/', 390, { hasTouch: true });
  await page.locator('[data-toggle-filters]').tap();
  const more = page.locator('[data-more-topics]');
  const topic = await page.locator('[data-topic]').first().boundingBox();
  for (const expanded of ['true', 'false']) {
    const box = await more.boundingBox();
    assert.ok(Math.abs(box.x - topic.x) < 1 && Math.abs(box.width - topic.width) < 1);
    assert.ok(box.height >= 44);
    await more.tap({ position: { x: box.width - 8, y: box.height / 2 } });
    assert.equal(await more.getAttribute('aria-expanded'), expanded);
  }
});

test('topic toggles restore multiple choices from the URL on mobile', async t => {
  const page = await open(t, '/projects/', 390);
  const toggle = page.locator('[data-toggle-filters]');
  await toggle.click();
  await page.getByRole('searchbox', { name: 'Search topics' }).fill('medical');
  await page.locator('[data-topic="Medical"]').click();
  await toggle.click();
  await page.locator('[data-topic-query] [data-clear-query]').click();
  await page.locator('[data-topic="Web"]').click();
  assert.deepEqual(new URL(page.url()).searchParams.getAll('tag'), ['Medical', 'Web']);
  await page.reload();
  await toggle.click();
  assert.equal(await page.locator('[data-topic][aria-pressed=true]').count(), 2);
  await page.locator('[data-topic=""]').click();
  assert.ok(!new URL(page.url()).searchParams.has('tag'));
});

test('opening search from a filter closes the menu and restores its trigger', async t => {
  const page = await open(t, '/projects/');
  const trigger = page.getByRole('combobox', { name: 'Filter by type' });
  await trigger.click();
  await page.locator('.choice-panel:popover-open').waitFor();
  await page.keyboard.press('Control+k');
  await page.getByRole('dialog', { name: 'Site Search' }).waitFor();
  assert.equal(await page.locator('.choice-panel:popover-open').count(), 0);
  await page.keyboard.press('Escape');
  await page.locator('#listing-type:focus').waitFor();
});

test('Thai archive search uses Thai results and readable phone titles', async t => {
  const page = await open(t, '/blog/?lang=th', 390);
  await page.locator('[data-featured-list] [href^="/th/blog/"]').waitFor();
  await search(page, 'Flutter');
  const row = page.getByRole('row').first();
  assert.match(await row.getByRole('link').getAttribute('href'), /^\/th\/blog\//);
  const heading = await row.getByRole('heading').boundingBox();
  assert.ok(heading.width > 245, 'title should have most of the row');
  const date = await row.getByText(/^\d{4}-\d\d-\d\d$/).boundingBox();
  assert.ok(date.height < 25 && date.y > heading.y, 'date should fit one line below title');
});

test('search leads to original articles and local permalinks remain useful', async t => {
  const page = await open(t, '/');
  const url = 'https://opentyphoon.ai/blog/en/agentic-workflows-principles';
  await search(page, 'Mastering Agentic Workflows');
  assert.equal(await page.getByRole('row').first().getByRole('link').getAttribute('href'), url);
  for (const prefix of ['', '/th']) {
    await page.goto(prefix + '/blog/agentic-workflows/');
    assert.equal(await page.locator('#post-article a').first().getAttribute('href'), url);
  }
});

test('academic service badges expand, turn independently and reset', async t => {
  const page = await open(t, '/publications/', 390);
  const wall = page.locator('.academic-services');
  const angle = locator =>
    locator.evaluate(el => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return Math.round((Math.atan2(matrix.m31, matrix.m11) * 180) / Math.PI);
    });
  const patch = wall.locator('figure a .patch').first();
  await patch.evaluate(node => node.scrollIntoView({ block: 'center' }));
  await patch.hover();
  const box = await patch.boundingBox();
  assert.ok(box);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  assert.ok(await patch.evaluate(el => el.classList.contains('held')));
  await page.mouse.move(x + box.width, y, { steps: 6 });
  await page.mouse.up();
  assert.equal(Math.abs(await angle(patch.locator('.dial'))), 180);
  const stack = wall.locator('.cycles').first();
  await stack.scrollIntoViewIfNeeded();
  await stack.hover();
  assert.equal(await stack.getAttribute('aria-expanded'), 'true');
  const faces = stack.locator('.dial');
  assert.ok((await faces.count()) > 1);
  const firstMonth = stack.locator('.patch').first();
  await firstMonth.hover();
  const monthBox = await firstMonth.boundingBox();
  assert.ok(monthBox);
  await page.mouse.down();
  await page.mouse.move(monthBox.x + monthBox.width, monthBox.y + monthBox.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  assert.ok(Math.abs((await angle(faces.first())) - 90) < 3);
  assert.equal(await stack.getAttribute('aria-expanded'), 'true');
  await stack.press('ArrowRight');
  assert.equal(await angle(faces.last()), 15);
  await stack.press('ArrowUp');
  await stack.press('ArrowLeft');
  assert.equal(await angle(stack.locator('.chosen .dial')), -15);
  assert.equal(await angle(faces.last()), 15);
  await stack.press('Escape');
  assert.equal(await stack.getAttribute('aria-expanded'), 'false');
  await stack.press('ArrowRight');
  assert.equal(await stack.getAttribute('aria-expanded'), 'true');
  assert.equal(await wall.locator('.covered').count(), 1);
  await stack.press('Escape');
  assert.equal(await wall.locator('.covered').count(), 0);
  const reset = wall.getByRole('button', { name: /Reset angles/ });
  await reset.click();
  assert.ok(await reset.isDisabled());
  assert.ok(
    await wall
      .locator('.dial')
      .evaluateAll(nodes =>
        nodes.every(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m11 === 1)
      )
  );
  assert.ok(await wall.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('academic service cycle stack opens and closes on touch', async t => {
  const page = await open(t, '/publications/', 390, { hasTouch: true });
  const wall = page.locator('.academic-services');
  const stack = wall.locator('.cycles').first();
  await stack.evaluate(node => node.scrollIntoView({ block: 'center' }));
  await stack.tap();
  assert.equal(await stack.getAttribute('aria-expanded'), 'true');
  const bounds = await wall.boundingBox();
  assert.ok(bounds);
  const patches = await stack
    .locator('.patch')
    .evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
  for (const [i, patch] of patches.entries()) {
    assert.ok(patch.left >= bounds.x && patch.right <= bounds.x + bounds.width);
    if (i) assert.ok(patch.left > patches[i - 1].right);
  }
  await wall.locator('h2').tap();
  assert.equal(await stack.getAttribute('aria-expanded'), 'false');
});
