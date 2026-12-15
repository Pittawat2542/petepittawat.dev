import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture, open, search } from './site.mjs';
async function checkArticleColumns(page) {
  const column = await page.locator('.site-header__container').boundingBox();
  for (const selector of ['.article-hero', '.article-related-list']) {
    const box = await page.locator(selector).boundingBox();
    assert.equal(box.x, column.x, selector + ' left edge');
    assert.equal(box.width, column.width, selector + ' width');
  }
  const body = await page.locator('#post-article').boundingBox();
  assert.equal(body.width, Math.min(720, column.width));
  assert.equal(body.x, column.x + (column.width - body.width) / 2);
  for (const selector of ['.article-main .toc-root', '.article-main > .callout.tldr']) {
    const box = await page.locator(selector).boundingBox();
    assert.equal(box.x, body.x, selector + ' left edge');
    assert.equal(box.width, body.width, selector + ' width');
  }
  assert.ok(
    await page.locator('#post-article').evaluate(el => el.scrollWidth <= el.clientWidth),
    'article content extends into the gutter'
  );
}

for (const width of [390, 768, 1280, 1440, 1536, 1615, 1616, 1728]) {
  test('article layout, language and reading order at ' + width + 'px', async t => {
    const page = await open(t, '/blog/flutter-whats-new-in-1-20/', width);
    const pane = page.locator('.toc-root details');
    const language = page.locator('.article-hero a[data-locale=th]');
    assert.ok(await language.isVisible());
    await checkArticleColumns(page);

    const summary = page.getByRole('note', { name: 'TL;DR', exact: true });
    assert.ok(await summary.locator('.callout-title svg').isVisible());
    assert.ok(await summary.evaluate(el => el.scrollWidth <= el.clientWidth));
    assert.equal(await pane.evaluate(el => el.open), false);
    await pane.locator('summary').press('Enter');
    const links = pane.locator('.toc-link');
    assert.ok(await links.first().isVisible());
    assert.ok(
      await links.evaluateAll(items =>
        items.every(
          (item, index) =>
            !index ||
            item.getBoundingClientRect().top >= items[index - 1].getBoundingClientRect().bottom
        )
      )
    );
    await links.nth(2).click();
    const bar = page.locator('.reading-bar.pinned');
    await bar.waitFor();
    const toolbar = await bar.boundingBox();
    const header = await page.locator('.site-header__container').boundingBox();
    assert.ok(toolbar.y > header.y + header.height);
    assert.equal(toolbar.x, header.x);
    assert.equal(toolbar.width, header.width);
    await bar.locator('summary').click();
    await bar
      .locator('[aria-current=location][href="' + (await links.nth(2).getAttribute('href')) + '"]')
      .waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await bar.locator('details').evaluate(el => el.open), false);
    const standard = bar.getByRole('button', { name: 'Standard text' });
    const large = bar.getByRole('button', { name: 'Larger text' });
    assert.equal(await standard.getAttribute('aria-pressed'), 'true');
    for (const option of [large, large, standard]) {
      await option.click();
      assert.equal(await standard.getAttribute('aria-pressed'), String(option === standard));
      assert.equal(await large.getAttribute('aria-pressed'), String(option === large));
      assert.equal(
        await page.locator('#post-article').evaluate(el => el.classList.contains('large')),
        option === large
      );
    }
    await bar.locator('a[href="#main-content"]').click();
    await language.click();
    await page.waitForURL('**/th/blog/flutter-whats-new-in-1-20/');
    const published = page.locator('.article-meta time');
    const date = new Date(await published.getAttribute('datetime'));
    assert.equal(
      await published.textContent(),
      date.toLocaleDateString('th-TH', { dateStyle: 'medium', timeZone: 'UTC' })
    );
    await checkArticleColumns(page);
    if (width < 960) await page.locator('#menu-toggle').click();
    assert.equal(
      await page.locator('header a[aria-current]:visible').getAttribute('href'),
      '/blog/'
    );
  });
}

test('Orbit provides native heading links, localized bylines and related reading without scripts', async t => {
  for (const prefix of ['', '/th']) {
    const page = await open(t, prefix + '/blog/the-common-language-of-knowledge/', 390, {
      javaScriptEnabled: false,
    });
    assert.match(await page.locator('.article-meta').innerText(), /Pittawat Taveekitworachai/);
    assert.equal(
      await page.locator('.article-hero img.orbit-art').evaluate(el => el.naturalWidth > 0),
      true
    );
    await page.locator('.toc-root summary').click();
    const link = page.locator('.toc-root a').first();
    await link.click();
    assert.equal(decodeURIComponent(new URL(page.url()).hash), await link.getAttribute('href'));
    assert.equal(await page.locator('.article-related-list .blog-card').count(), 3);
    assert.equal(await page.locator('.article-related-list .blog-card--compact-note').count(), 2);
  }
});

test('mobile navigation works without scripting', async t => {
  const page = await open(t, '/tags/ai/', 390, { javaScriptEnabled: false });
  assert.equal(
    await page.locator('[data-listing-toolbar]:visible, .search-trigger:visible').count(),
    0
  );
  await page.getByRole('button', { name: 'Open menu' }).click();
  const links = page.locator('header a:visible');
  const paths = await links.evaluateAll(nodes => nodes.map(link => link.pathname));
  for (const path of ['/blog/', '/projects/', '/publications/', '/talks/', '/about/'])
    assert.ok(paths.includes(path), path + ' unreachable');
  assert.equal(await page.locator('header [aria-current]:visible').getAttribute('href'), '/blog/');
  await page.getByRole('link', { name: 'Blog', exact: true }).click();
  await page.waitForURL(url => url.pathname === '/blog/');
  await page.goto('/series/');
  await page.getByRole('button', { name: 'Open menu' }).press('Enter');
  assert.equal(await page.locator('header [aria-current]:visible').getAttribute('href'), '/blog/');
});

test('collection summaries, tags and overflow actions fit above the next card section', async t => {
  const page = await open(t, '/projects/', 390);
  for (const path of ['/projects/', '/publications/', '/talks/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.locator('[data-listing-item] .media-card__body').count());
    for (const width of [390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const clipped = await page
        .locator('[data-listing-item] .media-card__body')
        .evaluateAll(bodies =>
          bodies
            .filter(body => {
              const box = body.getBoundingClientRect();
              const children = body.querySelectorAll(
                '[data-card-description], [data-card-overflow-item], button'
              );
              return [...children].some(child => {
                const rect = child.getBoundingClientRect();
                // The invisible pointer target extends past the button and adds to scrollHeight.
                const content = document.createRange();
                content.selectNodeContents(child);
                const clipped = child.matches('.site-button')
                  ? content.getBoundingClientRect().bottom > rect.bottom + 1
                  : child.scrollHeight > child.clientHeight + 1 &&
                    !(
                      child.matches('[data-card-description]') &&
                      Number(getComputedStyle(child).webkitLineClamp) >= 3
                    );
                return (
                  rect.height > 0 &&
                  (rect.bottom > box.bottom + 1 || rect.right > box.right + 1 || clipped)
                );
              });
            })
            .map(body => body.querySelector('h3').textContent)
        );
      assert.deepEqual(clipped, [], path + ' at ' + width + 'px');
      if (width === 390) {
        const card = page.locator('[data-featured-list] .media-card');
        const media = await card.locator('.media-card__media').boundingBox();
        const heading = await card.locator('h3').boundingBox();
        assert.ok(heading.y >= media.y + media.height, path + ' title touches the image');
      }
    }
  }
});

test('collection footers keep direct links and details on one line', async t => {
  const page = await open(t, '/publications/');
  for (const path of ['/publications/', '/talks/', '/projects/']) {
    await page.goto(path);
    // Exercise offscreen cards too, regardless of the browser's rendering budget.
    await page.addStyleTag({
      content: '[data-listing-item] {content-visibility:visible !important}',
    });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 320, 390, 1024]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(
        () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      );
      const errors = await page.locator('.collection-card:visible').evaluateAll(cards => {
        return cards
          .filter(card => {
            const details = card.querySelector('.media-card__details').getBoundingClientRect();
            const links = card.querySelectorAll('.collection-card__resources a');
            return [...links].some(link => {
              if (getComputedStyle(link).visibility === 'hidden') return false;
              const rect = link.getBoundingClientRect();
              return (
                rect.right > details.left ||
                Math.abs(rect.top - details.top) > 1 ||
                rect.height > details.height + 1
              );
            });
          })
          .map(card => card.querySelector('h3').innerText);
      });
      assert.deepEqual(errors, [], path + ' at ' + width);
    }
  }
});

test('mobile projects expose the whole summary on the card and in details', async t => {
  const page = await open(t, '/projects/', 390);
  const card = page.locator('[data-featured-list] .project-card');
  const summary = card.locator('[data-card-description]');
  assert.ok(await summary.evaluate(el => el.scrollHeight <= el.clientHeight + 1));
  await card.getByRole('button', { name: /^View details/ }).click();
  const dialog = page.getByRole('dialog');
  assert.ok((await dialog.innerText()).includes(await summary.innerText()));
});

test('reduced motion keeps the logo and portrait orbit still', async t => {
  const page = await open(t, '/', 768);
  const mark = page.locator('header svg.site-logo');
  await mark.hover();
  assert.equal(await mark.evaluate(svg => svg.getAnimations({ subtree: true }).length), 0);
  assert.ok(await page.locator('.hero-avatar__image').isVisible());
  assert.ok(
    await page
      .locator('.orbit .spin, .orbit .flash, .orbit .comet')
      .evaluateAll(stars => stars.length > 0 && stars.every(el => el.getAnimations().length === 0))
  );
});

test('an individual search result retains its title filter and anchor', async t => {
  const page = await open(t, '/');
  await search(page, 'Typhoon-Si Med-Thinking 4B');
  const link = page.locator('[role="row"] a[href^="/projects/?"]').first();
  const url = new URL(await link.getAttribute('href'), fixture.origin);
  assert.equal(url.searchParams.get('q'), 'Typhoon-Si Med-Thinking 4B');
  assert.match(url.hash, /^#project-typhoon-si-med-thinking-4b-/);
  await link.click();
  await page.waitForURL(url.href);
  assert.ok(await page.locator(url.hash).isVisible());
});

for (const width of [390, 1200]) {
  test('approved layout and typography at ' + width + 'px', async t => {
    const mobile = width === 390;
    const page = await open(t, '/', width);
    const gutter = mobile ? 20 : 64;
    const column = width - 2 * gutter;
    const titleLeading = 1.16;
    async function checkType(selector, family, size, leading) {
      const style = await page
        .locator(selector)
        .first()
        .evaluate(el => {
          const css = getComputedStyle(el);
          return [css.fontFamily, parseFloat(css.fontSize), parseFloat(css.lineHeight)];
        });
      assert.ok(style[0].includes(family), selector);
      assert.ok(Math.abs(style[1] - size) < 0.05, `${selector} font size`);
      assert.ok(Math.abs(style[2] - size * leading) < 0.5, selector + ' line height');
    }
    for (const selector of [
      '.site-header__container',
      'main > section:first-of-type',
      '.site-footer__main',
    ]) {
      const box = await page.locator(selector).boundingBox();
      assert.equal(box.x, gutter, selector);
      assert.equal(box.width, column, selector);
    }
    const header = await page.locator('.site-header').boundingBox();
    assert.equal(header.height, mobile ? 56 : 64);
    if (mobile) {
      const toggle = page.getByRole('button', { name: 'Open menu' });
      for (const action of [toggle, page.getByRole('button', { name: 'Open search' })]) {
        const { width, height } = await action.boundingBox();
        assert.deepEqual([width, height], [36, 36]);
        assert.ok(
          await action.evaluate(el => {
            const rect = el.getBoundingClientRect();
            return [-21, 21].every(dx =>
              [-21, 21].every(dy =>
                el.contains(
                  document.elementFromPoint(
                    rect.x + rect.width / 2 + dx,
                    rect.y + rect.height / 2 + dy
                  )
                )
              )
            );
          }),
          '44px pointer target around each header icon'
        );
      }
      await toggle.click();
      assert.equal((await page.locator('#mobile-menu').boundingBox()).y, header.y + header.height);
      await page.keyboard.press('Escape');
    }
    await checkType('#hero .lead', 'Anuphan', mobile ? 19 : 26.264, 1.35);
    await checkType('#hero .paths p', 'Krub', mobile ? 15 : 16, mobile ? 1.43 : 1.55);
    await checkType('#writing-title', 'Anuphan', mobile ? 21 : 32, titleLeading);
    assert.equal(await page.locator('main header .site-button--subtle').count(), 4);
    assert.equal(
      await page.locator('#work .actions').evaluate(el => getComputedStyle(el).columnGap),
      mobile ? '8px' : '12px'
    );
    assert.equal(
      await page
        .locator('.page-section')
        .first()
        .evaluate(el => getComputedStyle(el).marginTop),
      mobile ? '32px' : '56px'
    );

    await page.goto('/projects/');
    await checkType('.page-title', 'Anuphan', mobile ? 40 : 60, titleLeading);
    await checkType('[data-featured-list] h3', 'Anuphan', mobile ? 18 : 22, titleLeading);
    assert.equal(
      await page
        .locator('.media-card__body')
        .first()
        .evaluate(el => getComputedStyle(el).paddingLeft),
      mobile ? '16px' : '24px'
    );

    for (const locale of ['', '/th']) {
      await page.goto(locale + '/blog/agentic-workflows/');
      await checkType('#post-article p', 'Krub', mobile ? 16 : 18, mobile ? 1.68 : 1.8);
      assert.equal(
        (await page.locator('#post-article').boundingBox()).width,
        Math.min(column, 720)
      );
      if (locale) {
        assert.equal(
          await page
            .locator('.article-hero__title')
            .first()
            .evaluate(el => getComputedStyle(el).letterSpacing),
          'normal'
        );
      }
    }
  });
}
