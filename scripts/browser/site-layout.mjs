import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, search } from './site.mjs';
import verifyReviewUi from '../verify-review-ui.js';
import verifyStaticUi from '../verify-static-ui.js';
test('directories and archives share one page heading and keep the glow off articles', async t => {
  const page = await open(t, '/tags/', 390);
  const background = () =>
    page.locator('main').evaluate(el => getComputedStyle(el, '::before').backgroundImage);
  assert.match(await background(), /radial-gradient/);
  for (const path of ['/tags/', '/tags/ai/', '/series/', '/404.html', '/blog/', '/projects/']) {
    await page.goto(path);
    assert.equal(await page.locator('main h1').count(), 1, path);
    await page.locator('h1.page-title').waitFor();
    const archive = path === '/blog/' || path === '/projects/';
    assert.equal(await page.locator('.page-subtitle').count(), archive ? 0 : 1, path);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  }
  await page.goto('/blog/the-common-language-of-knowledge/');
  assert.equal(await background(), 'none');
});

test('Horizon artwork stays outside listing controls and follows the last section', async t => {
  const page = await open(t, '/blog/', 390);
  const scenes = { blog: 'comet', projects: 'rover', publications: 'planet', talks: 'satellite' };
  for (const [route, motif] of Object.entries(scenes)) {
    await page.goto('/' + route + '/');
    await page.evaluate(() => document.fonts.ready);
    const ending = page.locator('.listing-horizon[aria-hidden=true]');
    assert.equal(await ending.locator('.celestial').count(), 1);
    assert.ok(await ending.locator('.' + motif).isVisible());
    for (const width of [320, 390, 960, 1360]) {
      await page.setViewportSize({ width, height: 844 });
      const sketch = await page.locator('h1 .archive-sketch[aria-hidden=true]').boundingBox();
      const toolbar = await page
        .locator(width < 960 ? '[data-toggle-filters]' : '.archive-switches')
        .boundingBox();
      const heading = await page.locator('h1.page-title').boundingBox();
      assert.equal(sketch.x, heading.x, route + ' at ' + width);
      assert.ok(heading.x + heading.width <= toolbar.x, route + ' at ' + width);
      // Both measurements must describe the same layout frame during a responsive reflow.
      const gap = await ending.evaluate(
        scene =>
          scene.getBoundingClientRect().top -
          document.querySelector('main > .page-stack').getBoundingClientRect().bottom
      );
      assert.ok(gap >= -1, route + ' at ' + width + ' gap ' + gap);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }
    await page.emulateMedia({ forcedColors: 'active' });
    assert.equal(
      await page
        .locator(
          '.listing-sky:visible,.archive-sketch:visible,.listing-edges:visible,.listing-horizon:visible'
        )
        .count(),
      0
    );
    await page.emulateMedia({ forcedColors: 'none' });
  }
  await page.goto('/tags/ai/');
  assert.equal(await page.locator('.listing-horizon, .archive-sketch').count(), 0);
});

test('page and section headings stand alone without decorative labels', async t => {
  const page = await open(t, '/', 390);
  await page.getByRole('heading', { name: 'Selected work' }).waitFor({ state: 'attached' });
  for (const path of ['/', '/about/', '/tags/', '/tags/ai/', '/series/', '/404.html']) {
    await page.goto(path);
    assert.equal(
      await page.locator('main [class*="eyebrow"], main [class*="kicker"]').count(),
      0,
      path
    );
    assert.equal(await page.locator('main h1').count(), 1, path);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  }
});

test('site actions use one approved Button variant', async t => {
  const page = await open(t, '/');
  async function checkButtons() {
    const exceptions = await page.evaluate(() => {
      // Comboboxes and segmented options have their own interaction patterns.
      const controls = document.querySelectorAll('button, [role="button"], a.site-button');
      return [...controls]
        .filter(el => {
          if (
            el.matches('[role="combobox"], .segmented-control[role="group"] > button[aria-pressed]')
          )
            return false;
          return (
            !el.classList.contains('site-button') ||
            ['primary', 'soft', 'subtle'].filter(name =>
              el.classList.contains('site-button--' + name)
            ).length !== 1
          );
        })
        .map(el => el.outerHTML.slice(0, 160));
    });
    assert.deepEqual(exceptions, [], page.url());
  }
  await checkButtons();
  await search(page, '#');
  await page
    .getByRole('button', { name: /^#AI\b/i })
    .first()
    .waitFor();
  await checkButtons();
  for (const route of [
    'blog',
    'blog/flutter-key/',
    'th/blog/flutter-key/',
    'projects',
    'publications',
    'talks',
    'series',
    'about',
    '404.html',
  ]) {
    await page.goto('/' + route);
    await checkButtons();
  }
});

test('buttons lift on hover and settle on press while respecting reduced motion', async t => {
  const page = await open(t, '/404.html', 1280, { reducedMotion: 'no-preference' });
  const primary = page.locator('main .site-button--primary').first();
  async function state(button) {
    return button.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(el);
      return {
        y: el.getBoundingClientRect().y,
        fill: style.backgroundColor,
        shadow: style.boxShadow,
        color: style.color,
      };
    });
  }
  for (const button of [primary, page.locator('#navbar-theme'), page.locator('#navbar-search')]) {
    const rest = await state(button);
    await button.hover();
    const hover = await state(button);
    assert.equal(hover.y, rest.y - 3);
    assert.notEqual(hover.shadow, 'none');
    await page.mouse.down();
    const pressed = await state(button);
    assert.ok(pressed.y >= rest.y);
    assert.notEqual(pressed.fill, hover.fill);
    if (button === primary) {
      assert.notEqual(hover.fill, rest.fill);
      assert.notEqual(hover.shadow, rest.shadow);
      assert.match(pressed.shadow, /inset/);
      assert.equal(pressed.color, hover.color);
    }
    await page.mouse.move(1, 1);
    await page.mouse.up();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rest = await state(primary);
  await primary.hover();
  const hover = await state(primary);
  assert.equal(hover.y, rest.y);
  assert.notEqual(hover.shadow, 'none');
  assert.notEqual(hover.fill, rest.fill);
  assert.notEqual(hover.shadow, rest.shadow);
});

test('article tags are navigable links and card badges are static labels', async t => {
  const page = await open(t, '/blog/flutter-whats-new-in-1-20/', 1280, {
    reducedMotion: 'no-preference',
  });
  const linked = page.locator('.article-tags-inline a.site-button--subtle').first();
  assert.equal(await linked.locator('.site-tag').count(), 1);
  async function feedback(el) {
    await Promise.all(el.getAnimations().map(animation => animation.finished));
    const style = getComputedStyle(el);
    return [style.translate, style.boxShadow, style.backgroundColor];
  }
  await linked.scrollIntoViewIfNeeded();
  const top = (await linked.boundingBox()).y;
  const tag = linked.locator('.site-tag');
  const rest = await tag.evaluate(feedback);
  await linked.hover();
  const hover = await linked.evaluate(feedback);
  assert.equal((await linked.boundingBox()).y, top - 3);
  assert.equal(hover[1], 'none');
  assert.equal(hover[2], 'rgba(0, 0, 0, 0)');
  assert.notEqual((await tag.evaluate(feedback))[2], rest[2]);
  assert.deepEqual(await linked.boundingBox(), await tag.boundingBox());
  const destination = await linked.getAttribute('href');
  assert.match(destination, /^\/tags\//);
  await linked.press('Enter');
  await page.waitForURL(url => url.pathname === destination);
  await page.goto('/blog/');
  const label = page.locator('.media-card__badges span.site-badge').first();
  assert.equal(await label.evaluate(el => el.tabIndex), -1);
  const spacing = await label.evaluate(el => {
    const style = getComputedStyle(el);
    return [parseFloat(style.paddingInlineStart), parseFloat(style.paddingBlockStart)];
  });
  assert.ok(spacing[0] > spacing[1] && spacing[1] > 0, 'badge padding survives the page reset');
  // Cover badges are decorative and pass pointer events through to the artwork.
  await label.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const badgeRest = await label.evaluate(feedback);
  const badgeBox = await label.boundingBox();
  await page.mouse.move(badgeBox.x + badgeBox.width / 2, badgeBox.y + badgeBox.height / 2);
  assert.deepEqual(await label.evaluate(feedback), badgeRest);
  await search(page, '');
  const rule = page.locator('.search-modal .site-rule').first();
  await rule.waitFor();
  assert.equal(await rule.evaluate(el => getComputedStyle(el).height), '1px');
  assert.equal(await rule.getAttribute('role'), 'none');
});

test('About renders the complete story without JavaScript', async t => {
  const page = await open(t, '/about/', 390, { javaScriptEnabled: false });
  const about = page.locator('.about-page');
  assert.deepEqual(
    await about
      .locator('h1,h2')
      .allTextContents()
      .then(items => items.map(s => s.trim())),
    ['I’m Pete, now in Singapore.', 'What drives me', 'My journey', 'Beyond research']
  );
  assert.deepEqual(await about.locator('.orrery h3').allTextContents(), [
    'Deepen',
    'Discover',
    'Distribute',
  ]);
  assert.equal(await about.locator('.transit li').count(), 4);
  assert.equal(await about.locator('astro-island, .sky-toggle:visible').count(), 0);
  await about
    .getByRole('link', { name: /NAIL.*Nanyang Technological University AI Language Group/ })
    .waitFor();
  await about.getByRole('link', { name: /AARG.*Autonomous Agents Research Group/ }).waitFor();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const labels = about.locator('.stops > div > span');
    assert.deepEqual(await labels.allInnerTexts(), ['Thailand', 'Japan', 'Singapore']);
    const tops = await labels.evaluateAll(items => items.map(el => el.getBoundingClientRect().top));
    assert.ok(Math.max(...tops) - Math.min(...tops) < 1, 'Landmark labels share a baseline');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test('About connects the principles to the timeline and keeps the night sky decorative', async t => {
  const page = await open(t, '/about/', 1280);
  const about = page.locator('.about-page');
  assert.equal(await about.getByRole('heading', { level: 2 }).count(), 3);
  assert.ok(
    await about.locator('h2').evaluateAll(headings => headings.every(el => el.offsetWidth === 1))
  );
  assert.ok(await about.locator('.earthlight[aria-hidden=true]').isVisible());
  const star = about.locator('.earthlight .ember').first();
  const color = () => star.evaluate(el => getComputedStyle(el).fill);
  const dark = await color();
  await page.locator('#navbar-theme').click();
  assert.notEqual(await color(), dark);
  for (const width of [1280, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForFunction(() => {
      const path = document.querySelector('.story-path path[d]');
      if (!path) return false;
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM());
      const beacon = document.querySelector('.transit .beacon').getBoundingClientRect();
      return (
        Math.abs(end.x - (beacon.left + beacon.width / 2)) < 1 && Math.abs(end.y - beacon.top) < 1
      );
    });
  }
});

test('Motion preference follows navigation and reloads', async t => {
  const page = await open(t, '/about/', 390, { reducedMotion: 'no-preference' });
  await page.locator('.stops .sky-toggle').click();
  await page.goto('/');
  assert.equal(await page.locator('.orbit .pause').getAttribute('aria-pressed'), 'true');
  await page.goto('/404.html');
  assert.equal(
    await page.locator('.lost .star-motion-toggle').getAttribute('aria-pressed'),
    'true'
  );
  await page.goto('/about/');
  await page.locator('.orrery .sky-toggle').click();
  await page.reload();
  assert.equal(await page.locator('.sky-toggle[aria-pressed="false"]').count(), 4);
});

test('About sky pauses across sections and honors changes to reduced motion', async t => {
  const page = await open(t, '/about/', 1280, { reducedMotion: 'no-preference' });
  const moon = page.locator('.moonwalk');
  for (const name of ['comet', 'satellite', 'whale', 'saucer']) {
    await moon.hover();
    await page.waitForFunction(
      name =>
        document
          .querySelector('.' + name)
          .getAnimations()
          .some(a => a.playbackRate === 1) &&
        document.querySelector('.explorer').getAnimations()[0]?.playbackRate === 0.2,
      name
    );
    await page.mouse.move(0, 0);
    await page.waitForFunction(
      () => document.querySelector('.explorer').getAnimations()[0]?.playbackRate === 1
    );
  }
  await page.locator('.sky-toggle').last().press('Space');
  assert.equal(await page.getByRole('button', { name: 'Pause motion', pressed: true }).count(), 4);
  assert.equal(await page.locator('.sky-toggle .play:visible').count(), 4);
  assert.equal(await page.locator('.sky-toggle .stop:visible').count(), 0);
  const running = () =>
    page
      .locator('.about-page')
      .evaluate(
        el =>
          el
            .getAnimations({ subtree: true })
            .filter(a => !(a instanceof CSSTransition) && a.playState === 'running').length
      );
  assert.equal(await running(), 0);
  await page.locator('.sky-toggle').first().press('Enter');
  assert.equal(await page.locator('.sky-toggle .stop:visible').count(), 4);
  assert.ok((await running()) > 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.sky-toggle').first().waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.querySelector('.moonwalk').disabled);
  assert.equal(await running(), 0);
});

test('both widget extraction articles expose all four photos through Figure', async t => {
  const page = await open(t, '/blog/', 390);
  // Inspect the generated markup without depending on the external photo host.
  await page.route('https://images.unsplash.com/**', route => route.abort());
  for (const prefix of ['', '/th']) {
    await page.goto(prefix + '/blog/flutter-extract-as-a-widget-vs-extract-as-a-method/');
    const article = page.locator('#post-article');
    const images = article.locator('.mdx-figure__link[aria-haspopup="dialog"] img');
    assert.equal(await images.count(), 4);
    assert.match(await images.nth(2).getAttribute('src'), /photo-1509966756634-9c23dd6e6815/);
    assert.doesNotMatch(await article.textContent(), /!\[More shots/);
  }
});

test('lightbox scroll zoom stays under the pointer and supports panning and reset', async t => {
  const page = await open(t, '/blog/flutter-key/', 1200);
  await page.locator('.mdx-figure__link[aria-haspopup=dialog]').first().click();
  const image = page.getByRole('dialog').locator('img');
  await image.evaluate(el => el.decode());
  const fitted = await image.boundingBox();
  const scroll = await page.evaluate(() => window.scrollY);
  await page.mouse.move(300, 420);
  await page.mouse.wheel(0, -340);
  await page.waitForFunction(
    width => document.querySelector('.figure-lightbox img').getBoundingClientRect().width > width,
    fitted.width
  );
  const zoomed = await image.boundingBox();
  assert.ok(Math.abs((300 - zoomed.x) / zoomed.width - (300 - fitted.x) / fitted.width) < 0.01);
  await page.mouse.down();
  await page.mouse.move(380, 420, { steps: 4 });
  await page.mouse.up();
  assert.ok(Math.abs((await image.boundingBox()).x - zoomed.x - 80) < 1);
  await page.mouse.wheel(0, 800);
  await page.waitForFunction(
    width => document.querySelector('.figure-lightbox img').getBoundingClientRect().width === width,
    fitted.width
  );
  assert.equal(await page.evaluate(() => window.scrollY), scroll);
  await page.keyboard.press('Escape');
  await image.waitFor({ state: 'detached' });
});

test('a two-finger pinch enlarges the figure without closing it', async t => {
  const page = await open(t, '/blog/flutter-key/', 390, { hasTouch: true });
  await page.locator('.mdx-figure__link[aria-haspopup=dialog]').first().tap();
  const image = page.getByRole('dialog').locator('img');
  await image.evaluate(el => el.decode());
  const session = await page.context().newCDPSession(page);
  const touch = (type, xs) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: xs.map((x, id) => ({ id, x, y: 420 })),
    });
  await touch('touchStart', [145, 245]);
  await touch('touchMove', [95, 295]);
  await touch('touchEnd', []);
  assert.ok((await image.boundingBox()).width > 700);
  await page.getByRole('button', { name: 'Close image' }).tap();
  await image.waitFor({ state: 'detached' });
});

test('active contents links use borderless glass and keep keyboard focus visible', async t => {
  const page = await open(t, '/blog/flutter-key/', 1728);
  await page.locator('.toc-root summary').press('Enter');
  const first = page.locator('.toc-root .toc-link').first();
  await first.press('Enter');
  await page.locator('.reading-bar.pinned summary').press('Enter');
  const active = page.locator(
    '.reading-bar .toc-link[aria-current="location"][href="' +
      (await first.getAttribute('href')) +
      '"]'
  );
  await active.waitFor();
  const surface = () =>
    active.evaluate(el => {
      const style = getComputedStyle(el);
      return [
        style.borderWidth,
        style.backgroundImage,
        style.backdropFilter,
        style.backgroundColor,
      ];
    });
  for (const light of [false, true]) {
    await page.evaluate(light => document.documentElement.classList.toggle('light', light), light);
    const [border, gradient, blur, fill] = await surface();
    assert.equal(border, '0px');
    assert.equal(gradient.includes('linear-gradient'), light);
    assert.equal(blur, 'blur(14px)');
    assert.match(fill, /0\.88/);
  }
  await page.locator('.reading-bar a[href="#post-article"]').press('Tab');
  assert.ok(await active.evaluate(el => el.matches(':focus-visible')));
  assert.equal(await active.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  const [border, gradient, blur, fill] = await surface();
  assert.deepEqual([border, gradient, blur], ['0px', 'none', 'none']);
  assert.doesNotMatch(fill, /0\.88/);
});

test('article lightbox fills a phone, keeps the original image and dismisses on backdrop click', async t => {
  const page = await open(t, '/blog/flutter-key/', 390);
  const trigger = page.locator('.mdx-figure__link[aria-haspopup=dialog]').first();
  const src = await trigger.locator('img').getAttribute('src');
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const image = dialog.locator('img');
  await image.evaluate(el => el.decode());
  assert.equal(await image.getAttribute('src'), new URL(src, page.url()).href);
  assert.equal(Math.round((await image.boundingBox()).width), 390);
  await page.mouse.click(20, 90);
  await dialog.waitFor({ state: 'detached' });
  await page.locator('.mdx-figure__link:focus').waitFor();
});

test('archive counts and code languages use static badges in both article languages', async t => {
  const page = await open(t, '/tags/', 390);
  const counts = await page.locator('.topic-directory .site-badge').allTextContents();
  assert.ok(counts.length && counts.every(count => /^\d+ posts?$/.test(count)));
  for (const prefix of ['', '/th']) {
    await page.goto(prefix + '/blog/js-event-bubbling-capture/');
    const copy = page
      .getByRole('button', { name: prefix ? 'คัดลอกโค้ด' : 'Copy code to clipboard' })
      .first();
    await copy.locator('svg[data-icon="copy"]').waitFor();
    const label = page.locator('pre .code-lang-badge.site-badge').first();
    await label.waitFor({ state: 'attached' });
    assert.ok((await label.textContent()).trim());
    assert.equal(await label.evaluate(el => el.tabIndex), -1);
  }
});

test('collection cards offer direct links and show tags and resource icons in details', async t => {
  const page = await open(t, '/projects/');
  for (const path of ['projects', 'publications', 'talks']) {
    await page.goto('/' + path + '/');
    const card = page.locator('[data-featured-list] .collection-card');
    const links = card.locator('.collection-card__resources a');
    assert.ok(await links.count(), path);
    assert.equal(await card.locator('.site-tag, .brand-icon').count(), 0);
    await card.locator('.media-card__details').click();
    const dialog = page.getByRole('dialog');
    assert.equal(await dialog.locator('h3').innerText(), await card.locator('h3').innerText());
    assert.equal(await dialog.locator('header').innerText(), await card.locator('h3').innerText());
    assert.ok(
      await dialog
        .locator('.card-details-modal__body > .card-details-modal__tags:first-child .site-tag')
        .count()
    );
    assert.equal(
      await dialog.locator('.card-cover img').getAttribute('src'),
      await card.locator('.card-cover img').getAttribute('src')
    );
    const destinations = await dialog
      .locator('footer a')
      .evaluateAll(els => els.map(el => el.href));
    for (const link of await links.all()) {
      assert.ok((await link.innerText()).trim());
      assert.ok(destinations.includes(await link.evaluate(el => el.href)));
    }
    if (path === 'projects') {
      await dialog
        .locator('footer .brand-icon[data-size="sm"] svg[aria-hidden="true"]')
        .first()
        .waitFor();
    }
    await page.keyboard.press('Escape');
  }
});

test('search hints open on hover and keyboard focus and dismiss independently', async t => {
  const page = await open(t, '/');
  const input = await search(page, 'research');
  const dialog = page.getByRole('dialog', { name: 'Site Search' });
  const clear = dialog.getByRole('button', { name: 'Clear search' });
  const close = dialog.getByRole('button', { name: 'Close search' });
  const tip = page.getByRole('tooltip');
  await clear.hover();
  await tip.waitFor();
  assert.equal(await tip.textContent(), 'Clear search');
  // Move through the hoverable space between the trigger and its hint.
  await page.mouse.move(1, 1, { steps: 10 });
  await tip.waitFor({ state: 'hidden' });
  await input.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  assert.ok(
    await dialog
      .getByRole('combobox', { name: 'Filters' })
      .evaluate(el => document.activeElement === el)
  );
  await page.keyboard.press('Tab');
  assert.ok(await close.evaluate(el => document.activeElement === el));
  await tip.waitFor();
  assert.match(await tip.textContent(), /Esc/);
  await page.keyboard.press('Escape');
  await tip.waitFor({ state: 'hidden' });
  assert.ok(await close.evaluate(el => document.activeElement === el));
  await close.press('Enter');
  await dialog.waitFor({ state: 'hidden' });
});

test('listing interactions and scroll controls', async t => verifyStaticUi(await open(t, '/')));
test('search, focus trapping and mobile archive layout', async t =>
  verifyReviewUi(await open(t, '/')));

test('Browline links work without JavaScript and use Pittawat Blue', async t => {
  const page = await open(t, '/blog/', 1024, { javaScriptEnabled: false });
  const link = page.locator('header a.site-logo-link');
  assert.equal(await link.getAttribute('href'), '/');
  const mark = link.locator('svg.site-logo');
  assert.ok(await mark.isVisible());
  assert.equal(await mark.locator('.letter path:visible').count(), 2);
  const fill = await mark.locator('rect').evaluate(tile => getComputedStyle(tile).fill);
  assert.equal(fill, 'rgb(44, 97, 206)');
  const home = page.locator('.site-footer .home');
  assert.equal(await home.getAttribute('href'), '/');
  assert.ok(await home.locator('img').evaluate(img => img.naturalWidth > 0));
  await page.locator('.site-footer__top').click();
  await page.waitForFunction(() => scrollY === 0);
  await page.locator('header a.site-logo-link').press('Enter');
  await page.waitForURL('/');
});

test('the two Ps spring back to the approved Browline mark after hover', async t => {
  const page = await open(t, '/', 1280, { reducedMotion: 'no-preference' });
  const logo = page.locator('header svg.site-logo');
  const pose = () =>
    logo.locator('.letter').evaluateAll(letters =>
      letters.map(letter => {
        const { rotate, translate, scale } = getComputedStyle(letter);
        return [rotate, translate, scale];
      })
    );
  const original = await pose();
  await logo.hover();
  const angles = await logo.evaluate(svg => {
    const motion = svg.getAnimations({ subtree: true });
    for (const animation of motion) {
      animation.pause();
      animation.currentTime = 100;
    }
    return [...svg.querySelectorAll('.letter')].map(letter => getComputedStyle(letter).rotate);
  });
  assert.deepEqual(angles, ['-90deg', '-90deg']);
  await page.mouse.move(0, 0);
  await logo.evaluate(svg => {
    for (const animation of svg.getAnimations({ subtree: true })) animation.finish();
  });
  assert.deepEqual(await pose(), original);
});

test('primary fills and dark-surface links keep readable contrast', async t => {
  const page = await open(t, '/');
  const [primary, foreground, link, canvas] = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    // Resolve OKLCH and color-mix to sRGB before measuring luminance.
    const ctx = document.createElement('canvas').getContext('2d');
    return ['primary', 'primary-foreground', 'accent-primary', 'canvas'].map(role => {
      const value = style.getPropertyValue('--color-' + role);
      if (!CSS.supports('color', value)) throw new Error('Invalid color for ' + role);
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    });
  });
  function luminance(rgb) {
    const [r, g, b] = rgb
      .map(channel => channel / 255)
      .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  assert.deepEqual(primary, [44, 97, 206]);
  assert.deepEqual(foreground, [255, 255, 255]);
  assert.ok((luminance(foreground) + 0.05) / (luminance(primary) + 0.05) >= 4.5);
  assert.ok((luminance(link) + 0.05) / (luminance(canvas) + 0.05) >= 4.5);
});
