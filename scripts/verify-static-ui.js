export default async function verifyStaticUi(page) {
  const origin = new URL(page.url()).origin;
  const failures = [];
  async function check(name, run) {
    try {
      await run();
      console.log(`PASS: ${name}`);
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
  }
  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }
  await check('reading progress moves with normal motion', async () => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`${origin}/blog/the-common-language-of-knowledge/`);
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
    await page.waitForFunction(() => {
      const bar = document.querySelector('[data-reading-progress]');
      const scale = new DOMMatrix(getComputedStyle(bar).transform).a;
      return scale > 0 && scale < 1;
    });
  });
  await check('scroll controls work without React hydration', async () => {
    await page.goto(`${origin}/blog/the-common-language-of-knowledge/`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
    await page.locator('[data-scroll-top][data-visible="true"]').waitFor();
    const button = page.locator('[data-scroll-top]');
    assert(
      (await button.getAttribute('data-visible')) === 'true',
      'back-to-top stays hidden after scrolling'
    );
    const progress = page.getByRole('progressbar', { name: 'Reading progress' });
    const before = Number(await progress.getAttribute('aria-valuenow'));
    assert(before > 0 && before < 100, 'reading progress does not expose the current percentage');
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
    assert(
      (await page.evaluate(() => window.scrollY)) === 0,
      'reduced-motion back-to-top is not immediate'
    );
    assert(
      (await button.getAttribute('data-visible')) === 'false',
      'back-to-top remains active at the top'
    );
  });
  await check(
    'publication citations retain author credit when filtering and restoring',
    async () => {
      await page.goto(`${origin}/publications/`);
      const cards = page.locator('.publication-card');
      assert(
        !(await cards.locator('[data-card-overflow-more]').count()),
        'unexpected overflow counter'
      );
      const bylines = cards.locator('.publication-byline');
      assert((await bylines.count()) === (await cards.count()), 'missing publication citations');
      assert(
        (await bylines.locator('strong').count()) === (await cards.count()),
        'missing author highlight'
      );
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
      assert(
        (await citation.locator('.publication-byline').innerText()) === authors,
        'citation changed when filtered'
      );
      await query.fill('');
      await featured.waitFor();
      await page
        .locator('[data-grid-list]')
        .getByRole('heading', { name: title, exact: true })
        .waitFor();
      assert(
        (await citation.locator('.publication-byline').innerText()) === authors,
        'citation changed after clearing search'
      );
    }
  );
  for (const route of ['projects', 'publications', 'talks']) {
    await check(`${route} details have one dialog owner and restore focus`, async () => {
      await page.goto(`${origin}/${route}/`);
      const trigger = page
        .locator('[data-listing-item] button[data-details-trigger]:visible')
        .first();
      await trigger.focus();
      await trigger.press('Enter');
      const dialog = page.locator('[data-listing-dialog]');
      const close = dialog.getByRole('button', { name: 'Close details' });
      await close.and(page.locator(':focus')).waitFor();
      assert(await dialog.isVisible(), 'keyboard activation did not open details');
      assert(
        (await trigger.getAttribute('aria-controls')) === (await dialog.getAttribute('id')),
        'trigger references the wrong dialog'
      );
      assert(
        (await trigger.getAttribute('aria-expanded')) === 'true',
        'trigger does not reflect open state'
      );
      assert(
        await close.evaluate(el => el === document.activeElement),
        'close button did not receive focus'
      );
      assert(
        (await page.evaluate(() => getComputedStyle(document.body).overflow)) === 'hidden',
        'page scroll was not locked'
      );
      await page.keyboard.press('Escape');
      await page.waitForFunction(
        el => el.getAttribute('aria-expanded') === 'false',
        await trigger.elementHandle()
      );
      await dialog.waitFor({ state: 'detached' });
      await trigger.and(page.locator(':focus')).waitFor();
      assert(await trigger.evaluate(el => el === document.activeElement), 'focus was not restored');
      assert(
        (await trigger.getAttribute('aria-expanded')) === 'false',
        'closed state was not restored'
      );
      assert(
        (await page.evaluate(() => getComputedStyle(document.body).overflow)) !== 'hidden',
        'scroll lock leaked after close'
      );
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
      assert(canceled === false, 'resource link was intercepted by the dialog controller');
      assert(!(await dialog.isVisible()), 'resource link opened details');
      const card = page.locator('[data-featured-list] .media-card');
      assert(!(await card.getAttribute('role')), 'interactive resources nested inside a button');
      assert(!(await card.locator('a[data-details-trigger]').count()), 'resource opens a dialog');
      const details = card.getByRole('button', { name: /^View details/i });
      assert(await details.isVisible(), 'missing explicit details button');
      await details.press('Space');
      await close.waitFor();
      await page.keyboard.press('Escape');
    });
  }
  await check('publication deep links open the correct item', async () => {
    await page.goto(`${origin}/publications/`);
    const id = await page
      .locator('[data-grid-list] [data-listing-item]')
      .first()
      .getAttribute('id');
    await page.goto(`${origin}/publications/?q=unmatched#${id}`);
    const dialog = page.locator('[data-listing-dialog]');
    await dialog.waitFor();
    assert(
      (await dialog.locator('h3').innerText()) ===
        (await page.locator(`[id="${id}"] h3`).first().innerText()),
      'deep link opened the wrong details'
    );
    assert(
      await page.locator(`[id="${id}"]`).isVisible(),
      'deep-linked item remained filtered out'
    );
    await page.keyboard.press('Escape');
  });
  await check('empty results can broaden the year without losing the search', async () => {
    await page.goto(`${origin}/blog/?lang=en&q=flutter&year=1900&sort=oldest`);
    const action = page.locator('[data-all-years]');
    await action.waitFor();
    const expected = parseInt(await page.locator('[data-year-count]').innerText(), 10);
    await action.click();
    const params = new URL(page.url()).searchParams;
    assert(!params.has('year'), 'year filter remained active');
    assert(params.get('q') === 'flutter' && params.get('sort') === 'oldest', 'lost query or sort');
    assert(
      (await page.locator('[data-listing-item]:not([hidden])').count()) === expected,
      'year suggestion did not match the restored result count'
    );
  });
  await check('listing filtering, sorting, tags, and URL state survive reload', async () => {
    await page.goto(`${origin}/projects/`);
    const input = page.locator('[data-listing-query] input');
    await input.fill('zzzz-unmatched');
    await page.locator('[data-listing-empty]').waitFor();
    assert(
      new URL(page.url()).searchParams.get('q') === 'zzzz-unmatched',
      'query is missing from URL'
    );
    await page.reload();
    assert((await input.inputValue()) === 'zzzz-unmatched', 'URL query was not restored');
    await page.locator('[data-reset-results]').click();
    assert((await input.inputValue()) === '', 'reset retained the query');
    await page.locator('[data-topic]:not([data-topic=""])').first().click();
    await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
    assert(new URL(page.url()).searchParams.has('tag'), 'topic shortcut did not filter');
    await page.locator('[data-clear-all]').click();
    await page.locator('[data-featured-list]').waitFor();
    await page.locator('.archive-sort').hover();
    await page.getByRole('button', { name: 'Oldest', exact: true }).click();
    await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
    const dates = await page
      .locator('[data-listing-item]:not([hidden])')
      .evaluateAll(nodes => nodes.map(node => JSON.parse(node.dataset['meta']).date));
    assert(
      dates.every((date, i) => !i || date >= dates[i - 1]),
      'oldest sorting is incorrect'
    );
    await page.locator('[data-more-topics]').click();
    await page.locator('[data-topic="Medical"]').click();
    assert(new URL(page.url()).searchParams.has('tag'), 'selected tag was not written to the URL');
    await page.keyboard.press('Escape');
    await page.locator('[data-clear-all]:visible').first().click();
    assert(!new URL(page.url()).searchParams.has('tag'), 'clear-all left tag state behind');
    await page.goto(`${origin}/tags/ai/`);
    const tags = await page
      .locator('[data-listing-item]:not([hidden])')
      .evaluateAll(nodes => nodes.map(node => JSON.parse(node.dataset['meta']).tags));
    assert(
      tags.length > 0 && tags.every(values => values.includes('AI')),
      'tag route defaults are not applied'
    );
    await page.locator('[data-clear-all]:visible').first().click();
    await page.waitForURL(url => url.pathname === '/blog/', { timeout: 3000 });
    await page.reload();
    assert((await page.locator('h1').innerText()) === 'Blog', 'cleared archive still claims a tag');
    assert(
      (await page.locator('[data-listing-item]:not([hidden])').count()) > tags.length,
      'cleared tag route resets on reload'
    );
  });
  await check('language switching preserves featured presentation and URL preference', async () => {
    await page.goto(`${origin}/blog/?lang=en`);
    await page.locator('.segmented-control:has([data-locale])').hover();
    await page.locator('[data-locale="th"]').click();
    await page.waitForFunction(
      () =>
        new URL(location.href).searchParams.get('lang') === 'th' &&
        document.querySelector('[data-locale-status]').hidden
    );
    assert(
      (await page.locator('[data-featured-list] .blog-card--featured-essay').count()) === 1,
      'Thai featured card is missing'
    );
    assert(
      await page
        .locator('[data-featured-list] .blog-card')
        .getAttribute('href')
        .then(href => href.startsWith('/th/blog/')),
      'Thai cards use the wrong locale'
    );
    await page.locator('[data-locale="en"]').click();
    await page.waitForFunction(() => new URL(location.href).searchParams.get('lang') === 'en');
    await page.reload();
    assert(
      await page
        .locator('[data-featured-list] .blog-card')
        .getAttribute('href')
        .then(href => href.startsWith('/blog/')),
      'English URL preference was not restored'
    );
    const title = await page.locator('[data-grid-list] [data-listing-item] h3').first().innerText();
    await page.locator('[data-listing-query] input').fill(title);
    await page.locator('[data-featured-list]').waitFor({ state: 'hidden' });
    await page
      .locator('[data-grid-list]')
      .getByRole('heading', { name: title, exact: true })
      .waitFor();
    assert(
      !(await page.locator('.blog-card--featured-essay:visible').count()),
      'search promoted a match'
    );
    await page.locator('[data-listing-query] input').fill('');
    await page.locator('[data-featured-list]').waitFor();
    await page
      .locator('[data-grid-list]')
      .getByRole('heading', { name: title, exact: true })
      .waitFor();
    assert(
      (await page.locator('[data-grid-list] .blog-card--featured-essay').count()) === 0,
      'demoted blog card retains featured styling'
    );
  });
  if (failures.length) throw new Error(failures.join('\n'));
}
