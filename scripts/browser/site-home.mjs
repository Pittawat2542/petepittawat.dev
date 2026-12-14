import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, search } from './site.mjs';
test('approved corners, panel backgrounds and navigation icons', async t => {
  const page = await open(t, '/blog/');
  const control = page.locator('#navbar-search');
  const card = page.locator('.media-card:visible').first();
  await control.click();
  const dialog = page.locator('.search-modal');
  await dialog.waitFor();
  for (const [element, radius] of [
    [control, 10],
    [card, 18],
    [dialog, 22],
  ]) {
    const style = await element.evaluate(node => {
      const css = getComputedStyle(node);
      return {
        radius: css.borderTopLeftRadius,
        squircle:
          !CSS.supports('corner-shape', 'squircle') ||
          ['squircle', 'superellipse(2)'].includes(css.cornerShape),
        gradient: css.backgroundImage.includes('linear-gradient'),
        blur: css.backdropFilter,
      };
    });
    assert.equal(style.radius, radius + 'px');
    assert.ok(style.squircle);
    assert.equal(style.gradient, false);
    assert.equal(style.blur, element === control ? 'none' : 'blur(14px)');
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  for (const [path, icon] of Object.entries({
    blog: 'book-open',
    projects: 'boxes',
    publications: 'graduation-cap',
    talks: 'mic',
  })) {
    const link = page.locator(`#mobile-menu a[href="/${path}/"]`);
    assert.ok(await link.locator(`svg.lucide-${icon}[aria-hidden="true"]`).isVisible(), path);
    assert.ok((await link.innerText()).trim());
  }
  await page.emulateMedia({ forcedColors: 'active' });
  for (const element of [card, page.locator('#mobile-menu')]) {
    assert.equal(await element.evaluate(node => getComputedStyle(node).backdropFilter), 'none');
  }
});

test('site cards share surfaces and fit narrow and wide layouts', async t => {
  const page = await open(t, '/', 390);
  for (const [path, selectors] of [
    ['/', ['#latest-blog .blog-card']],
    ['/series/', ['.series-directory article']],
    ['/tags/', ['.topic-directory a']],
    ['/blog/the-common-language-of-knowledge/', ['.article-related-list .blog-card']],
    ['/projects/', ['[data-listing-empty]']],
  ]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of selectors) {
      const cards = page.locator(selector);
      assert.ok(await cards.count(), selector);
      assert.equal(
        await cards.evaluateAll(nodes => nodes.every(node => node.matches('.card-surface'))),
        true,
        selector
      );
    }
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      const overflow = await page.locator(selectors.join(',')).evaluateAll(cards =>
        cards
          .filter(card => {
            const rect = card.getBoundingClientRect();
            return (
              rect.right > innerWidth + 1 ||
              rect.left < -1 ||
              card.scrollWidth > card.clientWidth + 1
            );
          })
          .map(card => card.className)
      );
      assert.deepEqual(overflow, [], path + ' at ' + width);
    }
  }
});

test('Summit artwork follows translated sections without client scripts', async t => {
  for (const path of ['/', '/th/']) {
    const page = await open(t, path, 1440, { javaScriptEnabled: false });
    assert.equal(await page.locator('.star-chart').count(), 3);
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const mobile = width < 760;
      assert.equal(await page.locator('.heading-art:visible').count(), mobile ? 3 : 0);
      const dome = await page.locator('.dome').boundingBox();
      const title = await page.locator('#contact-title span').boundingBox();
      const profiles = await page.locator('.profiles').boundingBox();
      assert.ok(title.x + title.width <= dome.x);
      assert.ok(Math.abs(dome.y + dome.height - profiles.y) <= 10);
      const projects = page.locator('.works article');
      const lead = await projects.first().boundingBox();
      const next = await projects.nth(1).boundingBox();
      assert.equal(next.x > lead.x, !mobile);
      assert.equal(await page.locator('.summit-art:not([aria-hidden=true])').count(), 0);
    }
  }
});

test('homepage section dots yield space to the header buttons', async t => {
  for (const path of ['/', '/th/']) {
    const page = await open(t, path, 768);
    for (const width of [768, 600, 550, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const headers = await page.locator('main header .actions').evaluateAll(groups =>
        groups.map(group => {
          const header = group.parentElement;
          const title = header.querySelector('h2').getBoundingClientRect();
          const buttons = [...group.children].map(link => link.getBoundingClientRect());
          return {
            id: header.parentElement.id,
            inline: buttons[0].top < title.bottom && buttons[0].left >= title.right,
            together: buttons.every(button => button.top === buttons[0].top),
            fits: header.scrollWidth <= header.clientWidth,
          };
        })
      );
      assert.equal(headers.length, 3);
      for (const header of headers) {
        const context = path + ' ' + width + ' ' + header.id;
        assert.ok(header.fits && header.together, context);
        if (header.id !== 'work' || width >= 550) assert.ok(header.inline, context);
      }
    }
  }
});

test('homepage presents research first and stacks diagram cards on phones', async t => {
  const page = await open(t, '/', 1200);
  for (const path of ['/', '/th/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(
      await page.locator('main > section').evaluateAll(nodes => nodes.map(el => el.id)),
      ['hero', 'interests', 'work', 'writing', 'activity', 'contact']
    );
    assert.equal(await page.locator('#latest-blog .blog-card').count(), 3);
    assert.equal(await page.locator('#activity li').count(), 3);
    assert.equal(await page.locator('#activity .archive-links a svg').count(), 4);
    assert.deepEqual(await page.locator('#contact nav a').allInnerTexts(), [
      'Google Scholar',
      'ORCID',
      'GitHub',
      'LinkedIn',
      'Instagram',
    ]);
    for (const width of [1200, 768, 600, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const profileRows = await page.locator('#contact nav').evaluate(nav => {
        const bounds = nav.getBoundingClientRect();
        const rows = Object.groupBy([...nav.children], link => link.getBoundingClientRect().top);
        return Object.values(rows).map(row => ({
          count: row.length,
          fullWidth:
            Math.abs(row[0].getBoundingClientRect().left - bounds.left) < 1 &&
            Math.abs(row.at(-1).getBoundingClientRect().right - bounds.right) < 1,
        }));
      });
      assert.ok(profileRows.every(row => row.fullWidth));
      assert.deepEqual(
        profileRows.map(row => row.count),
        width === 320 ? [1, 2, 2] : width <= 600 ? [2, 3] : [5]
      );
      const items = await page.locator('.interest').evaluateAll(nodes =>
        nodes.map(el => {
          const rect = selector => el.querySelector(selector).getBoundingClientRect();
          return {
            top: el.getBoundingClientRect().top,
            inline: rect('svg').right <= rect('h3').left,
            fits: el.scrollWidth <= el.clientWidth,
          };
        })
      );
      assert.equal(items.length, 3);
      assert.ok(items.every(item => item.fits && item.inline === width <= 600));
      assert.equal(new Set(items.map(item => item.top)).size, width <= 600 ? 3 : 1);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    }
  }
});
test('Light navbar hover is blue and keeps the current page underlined', async t => {
  const page = await open(t, '/projects/', 1440, { reducedMotion: 'no-preference' });
  await page.evaluate(() => localStorage.setItem('site-theme', 'light'));
  await page.reload();
  const current = page.locator('#nav-list [aria-current="page"]');
  const link = page.locator('#nav-list a[href="/publications/"]');
  const fill = target => target.evaluate(el => getComputedStyle(el).backgroundColor);
  const rest = await fill(link);
  const tint = await fill(page.locator('.archive-rail [data-topic][aria-pressed="true"]').first());
  assert.notEqual(tint, rest);
  for (const target of [link, page.locator('#navbar-search'), page.locator('#navbar-theme')]) {
    await target.hover();
    const firstFrame = await target.evaluate(el => {
      const style = getComputedStyle(el);
      return [
        style.backgroundColor,
        style.backdropFilter,
        el.getAnimations().some(animation => animation.transitionProperty === 'background-color'),
      ];
    });
    assert.deepEqual(firstFrame, [tint, 'none', false]);
    assert.notEqual(
      await current.evaluate(el => getComputedStyle(el, '::before').boxShadow),
      'none'
    );
  }
});

test('Dark buttons share the same snow fill and blue ink across pages and dialogs', async t => {
  const page = await open(t, '/');
  const hover = async selector => {
    const target = page.locator(selector + ':visible').first();
    await target.hover();
    return target.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.color, style.backgroundImage];
    });
  };
  const expected = await hover('#work .actions a');
  assert.equal(expected[0], 'rgba(248, 252, 255, 0.9)');
  assert.equal(expected[2], 'none');
  const check = async (...selectors) => {
    for (const selector of selectors) assert.deepEqual(await hover(selector), expected, selector);
  };
  await check(
    '#work .links .site-button--soft',
    '#work .links .site-button--subtle',
    '#navbar-theme',
    '#navbar-search'
  );
  await page.locator('#navbar-search').click();
  await check(
    '.search-modal .search-filters',
    '.search-modal a.site-button',
    '.search-modal [aria-label="Close search"]'
  );
  await page.goto('/talks/');
  await check('.editorial-filter-toggle', '.collection-card__resources a');
  await page.locator('.collection-card .media-card__details:visible').first().click();
  await check('[data-listing-dialog] header button', '[data-listing-dialog] footer a');
  await page.goto('/series/');
  await check('.directory-toolbar a', '.card-surface .series-directory__link');
  await page.goto('/404.html');
  await check('#open-search');
});

test('Motion controls match the homepage overlay buttons in both themes', async t => {
  const page = await open(t, '/', 1200, { reducedMotion: 'no-preference' });
  const hover = async target => {
    await target.hover();
    return target.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.backgroundImage, style.color, style.backdropFilter];
    });
  };
  for (const light of [false, true]) {
    await page.evaluate(
      light => localStorage.setItem('site-theme', light ? 'light' : 'dark'),
      light
    );
    await page.goto('/');
    const expected = await hover(page.locator('#interests a[href="/about/"]'));
    for (const path of ['/', '/about/', '/404.html']) {
      if (path !== '/') await page.goto(path);
      const toggle = page.locator('[data-motion-toggle]').first();
      assert.deepEqual(await hover(toggle), expected, path);
      await toggle.click();
      assert.deepEqual(await hover(toggle), expected, path);
      await toggle.click();
    }
  }
});

test('Orbit controls work with the keyboard and pause ambient motion', async t => {
  const page = await open(t, '/', 1200, { reducedMotion: 'no-preference' });
  const orbit = page.locator('#hero .orbit');
  await orbit.locator('.face').press('Enter');
  await orbit.locator('.star').press('Space');
  await orbit.locator('.planet').press('Enter');
  assert.equal(await orbit.getAttribute('data-sky'), '1');
  assert.equal(await orbit.locator('[aria-pressed=true]').count(), 2);
  await orbit.locator('.pause').press('Space');
  assert.equal(
    await orbit
      .locator('.spin')
      .first()
      .evaluate(el => getComputedStyle(el).animationPlayState),
    'paused'
  );
  await page.locator('.updates a').last().focus();
  await page.keyboard.press('Tab');
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('.archive-links a')).opacity === '1'
  );
});

test('homepage keeps all four archive links available on touch and uses static localized routes', async t => {
  const page = await open(t, '/', 1024, { hasTouch: true, locale: 'th-TH' });
  const links = page.locator('#activity .archive-links a');
  assert.deepEqual(
    await links.evaluateAll(nodes => nodes.map(a => [a.pathname, getComputedStyle(a).opacity])),
    [
      ['/blog/', '1'],
      ['/projects/', '1'],
      ['/publications/', '1'],
      ['/talks/', '1'],
    ]
  );
  await page.setViewportSize({ width: 320, height: 844 });
  for (const target of ['.face', '.planet']) {
    const button = page.locator('.orbit ' + target);
    await button.tap();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
  }
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('#site-header a[hreflang]').count(), 0);
  const staticPage = await open(t, '/th/', 390, { javaScriptEnabled: false });
  assert.equal(await staticPage.locator('#latest-blog .blog-card').count(), 3);
  assert.equal(await staticPage.locator('html').getAttribute('lang'), 'th');
  assert.equal(await staticPage.locator('#site-header a[hreflang]').count(), 0);
  assert.equal(await staticPage.locator('.interest').count(), 3);
});

test('archive controls share translucent glass while panels retain contrast', async t => {
  const page = await open(t, '/projects/');
  const surface = selector =>
    page
      .locator(selector)
      .first()
      .evaluate(el => {
        const style = getComputedStyle(el);
        return {
          fill: style.backgroundColor,
          highlight: style.backgroundImage,
          filter: style.backdropFilter,
          shadow: style.boxShadow,
        };
      });
  for (const light of [false, true]) {
    await page.evaluate(light => document.documentElement.classList.toggle('light', light), light);
    const { shadow, ...material } = await surface('.site-header');
    assert.equal(material.highlight.includes('linear-gradient'), light);
    assert.match(material.fill, /\/ 0\.\d+\)/);
    assert.match(material.filter, /blur\(/);
    assert.notEqual(shadow, 'none');
    const { shadow: fieldShadow, ...control } = await surface('[data-topic-query] .glass-input');
    assert.notEqual(fieldShadow, 'none');
    if (light) {
      assert.match(control.fill, /\/ 0\.2\)/);
      assert.match(control.filter, /blur\(9px\) saturate\(1\.55\)/);
    } else assert.deepEqual(control, material);
    const check = async (selector, expected = control) => {
      const { shadow: elevation, ...actual } = await surface(selector);
      assert.deepEqual(actual, expected, selector);
      assert.notEqual(elevation, 'none', selector);
      return elevation;
    };
    await check('.collection-card', { ...material, highlight: 'none' });
    await check('.editorial-filter-toggle');
    await page.locator('[data-topic-query] .glass-input').first().hover();
    const { shadow: hoverShadow, ...hover } = await surface('[data-topic-query] .glass-input');
    assert.notEqual(hoverShadow, fieldShadow);
    if (light) assert.deepEqual(hover, control);
    else assert.notEqual(hover.fill, control.fill);
    await page.locator('.editorial-filter-toggle').first().hover();
    if (light) await check('.editorial-filter-toggle', hover);
    else assert.equal((await surface('.editorial-filter-toggle')).fill, 'rgba(248, 252, 255, 0.9)');
    const topic = ".archive-rail [data-topic][aria-pressed='true']";
    await page.locator(topic).first().hover();
    const checked = await surface(topic);
    assert.equal(checked.shadow, 'none');
    assert.equal(checked.filter, 'none');
    assert.equal(checked.highlight, 'none');
    await check('.glass-select');
    await page.locator('#listing-type').click();
    const menu = await check('.choice-panel:popover-open');
    assert.notEqual(menu, shadow);
    const option = page.locator('.choice-panel:popover-open [role=option]').first();
    await option.hover();
    await check('.choice-panel:popover-open [role=option]', hover);
    await option.click();
    assert.deepEqual(await surface(".choice-panel:popover-open [aria-selected='true']"), checked);
    await option.click();
    await page.keyboard.press('Escape');
    await page.locator('#navbar-search').click();
    const dialog = await check('.search-modal', material);
    assert.notEqual(dialog, menu);
    await check('.search-modal .glass-input', hover);
    await page.keyboard.press('Escape');
    await page.locator('.search-modal').waitFor({ state: 'hidden' });
  }
});
