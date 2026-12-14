import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { preview } from 'astro';
import { chromium } from 'playwright';
import verifyReviewUi from './verify-review-ui.js';
import verifyStaticUi from './verify-static-ui.js';

let server, browser, origin;
before(async () => {
  server = await preview({
    outDir: process.env.BUILD_DIR ?? 'dist',
    server: { host: '127.0.0.1', port: 0 },
    logLevel: 'silent',
  });
  origin = 'http://127.0.0.1:' + server.port;
  browser = await chromium.launch(
    process.env.CI || existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }
  );
});
after(async () => {
  await browser?.close();
  await server?.stop();
});

async function open(t, path, width = 1440, options = {}) {
  const page = await browser.newPage({
    baseURL: origin,
    viewport: { width, height: 844 },
    reducedMotion: 'reduce',
    ...options,
  });
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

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
      assert.ok(sketch.x + sketch.width <= toolbar.x, route + ' at ' + width);
      const stack = await page.locator('main > .page-stack').boundingBox();
      const scene = await ending.boundingBox();
      assert.ok(scene.y >= stack.y + stack.height - 1);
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

async function search(page, query) {
  await page.getByRole('button', { name: 'Open search' }).click();
  const input = page.getByRole('combobox', { name: 'Universal search' });
  await input.fill(query);
  return input;
}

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
    if (button === primary) {
      assert.notEqual(hover.fill, rest.fill);
      assert.match(pressed.shadow, /inset/);
      assert.equal(pressed.color, rest.color);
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
  await page.waitForURL(url => url.pathname.replace(/\/$/, '') === destination);
  await page.goto('/projects/');
  const label = page.locator('.media-card__badges span.site-badge').first();
  assert.equal(await label.evaluate(el => el.tabIndex), -1);
  const spacing = await label.evaluate(el => {
    const style = getComputedStyle(el);
    return [parseFloat(style.paddingInlineStart), parseFloat(style.paddingBlockStart)];
  });
  assert.ok(spacing[0] > spacing[1] && spacing[1] > 0, 'badge padding survives the page reset');
  // Cover badges are decorative and pass pointer events through to the artwork.
  await label.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const badgeBox = await label.boundingBox();
  await page.mouse.move(badgeBox.x + badgeBox.width / 2, badgeBox.y + badgeBox.height / 2);
  assert.deepEqual((await label.evaluate(feedback)).slice(0, 2), ['none', 'none']);
  await page.goto('/about/');
  const rule = page.locator('.site-rule').first();
  assert.equal((await rule.boundingBox()).height, 1);
  assert.equal(await rule.getAttribute('role'), 'none');
});

test('About renders basic cards without media wrappers or hydration', async t => {
  const page = await open(t, '/about/', 390, { javaScriptEnabled: false });
  const cards = page.locator('.about-page section.card-surface');
  assert.ok(await cards.count());
  assert.equal(
    await cards.locator('.media-card__media, .media-card__body, astro-island').count(),
    0
  );
  await page.locator('section.card-surface.spotlight-card > .milestone-timeline').waitFor();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(
      await cards.evaluateAll(elements =>
        elements.every(
          el =>
            parseFloat(getComputedStyle(el).padding) > 0 &&
            getComputedStyle(el).backgroundImage.includes('gradient') &&
            el.getBoundingClientRect().right <= innerWidth
        )
      )
    );
  }
});

test('About social links use small decorative brand marks', async t => {
  const page = await open(t, '/about/');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const selector = '.about-hero__social-link';
    const links = page.locator(selector);
    assert.ok(await links.count());
    assert.ok(
      await links.evaluateAll(items =>
        items.every(link => {
          const mark = link.querySelector('.brand-icon[data-size="sm"] > svg[aria-hidden="true"]');
          if (!mark) return false;
          const { width, height } = mark.getBoundingClientRect();
          return width === 16 && height === 16;
        })
      ),
      selector
    );
  }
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
    assert.match(gradient, /linear-gradient/);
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
  assert.equal((await image.boundingBox()).width, 390);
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
      await dialog.locator('img').getAttribute('src'),
      await card.locator('img').getAttribute('src')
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

test('archive page selections open a complete listing with mouse or keyboard', async t => {
  const page = await open(t, '/');
  for (const title of ['Publications', 'Projects', 'Talks']) {
    const input = await search(page, title);
    const first = page.getByRole('row').first().getByRole('link');
    await first.waitFor();
    const path = '/' + title.toLowerCase();
    assert.equal(await first.getAttribute('href'), path);
    if (title === 'Projects') await first.click();
    else await input.press('Enter');
    await page.waitForURL(url => url.pathname.replace(/\/$/, '') === path && !url.search);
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
    '/talks'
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
  assert.equal(await page.locator('[data-topic=""] small').innerText(), '1');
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
  assert.equal(await page.locator('[data-results-count]').innerText(), '8 projects');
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
    const border = await field.evaluate(el => getComputedStyle(el).border);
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
      [height, border, 'none', 'none', placeholderOpacity]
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
  assert.equal(await page.locator('[data-results-count]').textContent(), '29 projects');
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

test('Generated card covers follow live color scheme changes without JavaScript', async t => {
  const page = await open(t, '/projects/', 1280, { javaScriptEnabled: false, colorScheme: 'dark' });
  for (const collection of ['projects', 'publications', 'talks', 'blog']) {
    if (collection !== 'projects') await page.goto('/' + collection + '/');
    const image = page.locator('[data-featured-list] .card-cover img').first();
    const original = await image.getAttribute('src');
    const box = await image.boundingBox();
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      const path = colorScheme === 'light' ? original.replace(/\.webp$/, '.light.webp') : original;
      // Poll from the test runner because page scripts are disabled.
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        const current = await image.evaluate(img => img.complete && img.currentSrc);
        if (current && new URL(current).pathname === path) break;
        await new Promise(resolve => setTimeout(resolve, 25));
      }
      await image.evaluate(img => img.decode());
      const state = await image.evaluate(img => ({
        path: new URL(img.currentSrc).pathname,
        width: img.naturalWidth,
      }));
      assert.deepEqual(state, { path, width: 1200 });
      assert.deepEqual(await image.boundingBox(), box);
    }
  }
});

test('Generated card covers retain a fallback without JavaScript when images fail', async t => {
  const page = await open(t, '/', 1280, { javaScriptEnabled: false });
  await page.route('**/visual/cards/**/*.webp', route => route.abort());
  for (const collection of ['projects', 'publications', 'talks', 'blog']) {
    await page.goto('/' + collection + '/');
    const cover = page.locator('[data-featured-list] .card-cover').first();
    await cover.waitFor();
    const state = await cover.evaluate(el => {
      const image = el.querySelector('img');
      return {
        failed: image.complete && !image.naturalWidth,
        fallback: getComputedStyle(el).backgroundImage.includes('radial-gradient'),
        priority: image.fetchPriority,
        alt: image.alt,
        height: el.getBoundingClientRect().height,
      };
    });
    assert.ok(state.failed && state.fallback && state.height > 0, collection);
    assert.equal(state.priority, 'high');
    assert.equal(state.alt, '');
  }
});

test('Linked cards lift on hover in both themes and settle on press', async t => {
  const page = await open(t, '/', 1440, { reducedMotion: 'no-preference' });
  const card = page.locator('a.card-surface').first();
  const position = () =>
    card.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      return el.getBoundingClientRect().top;
    });
  await card.scrollIntoViewIfNeeded();
  for (const theme of ['dark', 'light']) {
    await page.evaluate(theme => {
      document.documentElement.classList.remove('dark', 'light');
      document.documentElement.classList.add(theme);
    }, theme);
    const top = await position();
    await card.hover();
    assert.equal(await position(), top - 3);
    await page.mouse.down();
    assert.equal(await position(), top);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    assert.equal(await position(), top);
  }
});

test('Linked cards and nested actions gain a shadow without movement under reduced motion', async t => {
  const page = await open(t, '/blog/');
  for (const route of ['/blog/', '/projects/']) {
    if (route !== '/blog/') await page.goto(route);
    const card = page.locator('.media-card:visible').first();
    const target = route === '/blog/' ? card : card.locator('button.media-card__details');
    const appearance = () =>
      card.evaluate(el => {
        const style = getComputedStyle(el);
        return { fill: style.backgroundColor, border: style.borderColor, shadow: style.boxShadow };
      });
    await page.mouse.move(1, 1);
    const rest = await appearance();
    assert.match(rest.fill, /\/ 0\.78\)/);
    await target.hover();
    const hover = await appearance();
    assert.notEqual(hover.fill, rest.fill);
    assert.notEqual(hover.border, rest.border);
    assert.notEqual(hover.shadow, rest.shadow);
    assert.equal(await card.evaluate(el => getComputedStyle(el).translate), 'none');
    await page.mouse.move(1, 1);
    await target.focus();
    assert.deepEqual(await appearance(), { ...rest, border: hover.border });
  }
});

test('Collection cards highlight View details only on direct hover', async t => {
  const page = await open(t, '/projects/');
  for (const featured of [true, false]) {
    const card = page
      .locator(
        featured
          ? '.project-card.media-card--featured:visible'
          : '.project-card:not(.media-card--featured):visible'
      )
      .first();
    const details = card.locator('.media-card__details');
    const fill = () =>
      details.evaluate(async el => {
        await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
        return getComputedStyle(el).backgroundColor;
      });
    await page.mouse.move(1, 1);
    const rest = await fill();
    await card.locator('h3').first().hover();
    assert.equal(await fill(), rest);
    await details.hover();
    assert.notEqual(await fill(), rest);

    await card.locator('.media-card__media').click();
    const dialog = page.locator('[data-listing-dialog]');
    await dialog.waitFor();
    assert.equal(await details.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  }
});

test('Lead BlogCards fit complete excerpt lines below a top-aligned heading', async t => {
  const page = await open(t, '/');
  for (const path of ['/', '/blog/']) {
    if (path !== '/') await page.goto(path);
    const card = page
      .locator(path === '/' ? '#latest-blog .blog-card' : '.blog-card--featured-essay')
      .first();
    await card.locator('p').evaluate(p => {
      p.textContent = (p.textContent + ' ').repeat(8);
    });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [390, 1024, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const metrics = await card.evaluate(el => {
        const body = el.querySelector('.media-card__body');
        const p = el.querySelector('p');
        const line = parseFloat(getComputedStyle(p).lineHeight);
        return {
          top:
            el.querySelector('h3').getBoundingClientRect().top - body.getBoundingClientRect().top,
          padding: parseFloat(getComputedStyle(body).paddingTop),
          available: Math.floor((p.parentElement.getBoundingClientRect().height + 0.1) / line),
          lines: Math.round(p.getBoundingClientRect().height / line),
          clamp: Number(getComputedStyle(p).webkitLineClamp),
        };
      });
      assert.ok(Math.abs(metrics.top - metrics.padding) < 1);
      assert.ok(metrics.available >= 3);
      assert.equal(metrics.lines, metrics.available);
      assert.equal(metrics.clamp, metrics.available);
    }
  }
});

test('BlogCard artwork fades toward the copy at each layout size', async t => {
  const page = await open(t, '/blog/');
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const list of ['featured', 'grid']) {
      const card = page.locator(`[data-${list}-list] .blog-card:visible`).first();
      const art = card.locator('.card-art');
      const mask = await art.evaluate(el => getComputedStyle(el).maskImage);
      const image = await art.boundingBox();
      const body = await card.locator('.media-card__body').boundingBox();
      assert.match(mask, /linear-gradient/);
      if (list === 'featured' && width >= 1024) {
        assert.match(mask, /to right/);
        assert.ok(image.x < body.x && image.x + image.width > body.x);
      } else {
        assert.doesNotMatch(mask, /to right/);
        assert.ok(image.y < body.y && image.y + image.height > body.y);
      }
    }
  }
});

test('BlogCard hover zooms the cover, moves the arrow and respects reduced motion', async t => {
  const page = await open(t, '/blog/', 1280, { reducedMotion: 'no-preference' });
  const card = page.locator('a.blog-card').first();
  const content = () =>
    card.evaluate(async el => {
      await Promise.all(
        el
          .getAnimations({ subtree: true })
          .filter(a => a instanceof CSSTransition)
          .map(a => a.finished)
      );
      return [
        ...el.querySelectorAll('h3, p, time, .media-card__badges, .media-card__footer span'),
      ].map(child => {
        const css = getComputedStyle(child);
        return [css.color, css.backgroundColor, css.translate, css.scale, css.rotate];
      });
    });
  const arrow = card.locator('.blog-card__arrow');
  const zoom = () => card.locator('.card-cover').evaluate(el => getComputedStyle(el).scale);
  const offset = () => arrow.evaluate(el => getComputedStyle(el).translate);
  assert.equal(await card.locator('time .lucide-calendar').count(), 1);
  assert.equal(await card.locator('.blog-card__footer .lucide-clock-3').count(), 1);
  const badge = card.locator('.media-card__media [data-slot=badge]');
  const mediaBox = await card.locator('.media-card__media').boundingBox();
  const badgeBox = await badge.boundingBox();
  assert.ok(Math.abs(mediaBox.x + mediaBox.width - badgeBox.x - badgeBox.width - 12) < 1);
  assert.ok(Math.abs(badgeBox.y - mediaBox.y - 12) < 1);
  await card.locator('h3 + time').waitFor();
  assert.doesNotMatch(await card.innerText(), /(Thai|English) (edition|only)/i);
  assert.ok(
    await card.evaluate(
      el =>
        Math.abs(el.querySelector('.media-card__media').clientWidth / el.clientWidth - 0.5) < 0.01
    )
  );
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  const rest = await content();
  assert.equal(await zoom(), '1');
  assert.equal(await offset(), 'none');
  await card.locator('h3').hover();
  assert.deepEqual(await content(), rest);
  assert.equal(await zoom(), '1.035');
  assert.equal(await offset(), '4px');
  await page.mouse.move(1, 1);
  await content();
  assert.equal(await zoom(), '1');
  assert.equal(await offset(), 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.locator('.media-card__media').hover();
  assert.equal(await zoom(), 'none');
  assert.equal(await offset(), 'none');
  assert.equal(await card.evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
});

test('Compact blog badges stay at the top right of the card across breakpoints', async t => {
  const page = await open(t, '/');
  const cards = page.locator('.blog-card--compact-note');
  assert.equal(await cards.locator('img, .blog-card__excerpt').count(), 0);
  assert.ok(await cards.count());
  for (const width of [320, 390, 720, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const card of await cards.all()) {
      const box = await card.boundingBox();
      const badge = await card.locator('.site-badge').boundingBox();
      const heading = await card.locator('h3').boundingBox();
      const date = await card.locator('time').boundingBox();
      assert.ok(Math.abs(box.x + box.width - badge.x - badge.width) <= 26);
      assert.ok(Math.abs(badge.y - box.y) <= 26);
      assert.ok(heading.x + heading.width <= badge.x || heading.y >= badge.y + badge.height);
      assert.ok(date.y >= heading.y + heading.height);
      const clock = card.locator('.lucide-clock-3');
      if (await clock.count()) {
        const calendar = await card.locator('.lucide-calendar').boundingBox();
        const reading = await clock.boundingBox();
        assert.ok(reading.x > calendar.x && Math.abs(reading.y - calendar.y) < 1);
      }
    }
  }
});

test('keyboard users can see focus on a blog card', async t => {
  const page = await open(t, '/blog/');
  const card = page.locator('a.blog-card').first();
  for (let i = 0; i < 30 && !(await card.evaluate(el => el.matches(':focus-visible'))); i++) {
    await page.keyboard.press('Tab');
  }
  assert.ok(
    await card.evaluate(el => {
      const style = getComputedStyle(el);
      return (
        el.matches(':focus-visible') &&
        ((style.outlineStyle !== 'none' && style.outlineColor !== 'rgba(0, 0, 0, 0)') ||
          style.boxShadow !== 'none')
      );
    })
  );
});

async function checkArticleColumns(page) {
  const column = await page.locator('.site-header__container').boundingBox();
  for (const selector of [
    '.article-hero',
    '.article-main .toc-root',
    '.article-main > .callout.tldr',
    '.article-related-list',
  ]) {
    const box = await page.locator(selector).boundingBox();
    assert.equal(box.x, column.x, selector + ' left edge');
    assert.equal(box.width, column.width, selector + ' width');
  }
  const body = await page.locator('#post-article').boundingBox();
  assert.equal(body.width, Math.min(720, column.width));
  assert.equal(body.x, column.x + (column.width - body.width) / 2);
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
    await bar.locator('summary').click();
    await bar
      .locator('[aria-current=location][href="' + (await links.nth(2).getAttribute('href')) + '"]')
      .waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await bar.locator('details').evaluate(el => el.open), false);
    await bar.locator('[data-size-toggle]').click();
    assert.equal(
      await page.locator('#post-article').evaluate(el => el.classList.contains('large')),
      true
    );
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
      '/blog'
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
  for (const path of ['/blog', '/projects', '/publications', '/talks', '/about'])
    assert.ok(paths.includes(path), path + ' unreachable');
  assert.equal(await page.locator('header [aria-current]:visible').getAttribute('href'), '/blog');
  await page.getByRole('link', { name: 'Blog', exact: true }).click();
  await page.waitForURL(url => url.pathname.replace(/\/$/, '') === '/blog');
  await page.goto('/series/');
  await page.getByRole('button', { name: 'Open menu' }).press('Enter');
  assert.equal(await page.locator('header [aria-current]:visible').getAttribute('href'), '/blog');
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
  const link = page.locator('[role="row"] a[href^="/projects?"]').first();
  const url = new URL(await link.getAttribute('href'), origin);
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
    async function checkType(selector, family, size, leading) {
      const style = await page
        .locator(selector)
        .first()
        .evaluate(el => {
          const css = getComputedStyle(el);
          return [css.fontFamily, parseFloat(css.fontSize), parseFloat(css.lineHeight)];
        });
      assert.ok(style[0].includes(family), selector);
      assert.equal(style[1], size, selector);
      assert.ok(Math.abs(style[2] - size * leading) < 0.01, selector + ' line height');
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
    await checkType('#hero .lead', 'Anuphan', mobile ? 19 : 26.264, 1.32);
    await checkType('#hero .paths p', 'Krub', mobile ? 15 : 16, mobile ? 1.45 : 1.5);
    await checkType('#writing-title', 'Anuphan', mobile ? 21 : 32, 1.18);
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
    await checkType('.page-title', 'Anuphan', mobile ? 40 : 60, 1.14);
    await checkType('[data-featured-list] h3', 'Anuphan', mobile ? 18 : 22, 1.14);
    assert.equal(
      await page
        .locator('.media-card__body')
        .first()
        .evaluate(el => getComputedStyle(el).paddingLeft),
      mobile ? '16px' : '24px'
    );

    for (const locale of ['', '/th']) {
      await page.goto(locale + '/blog/agentic-workflows/');
      await checkType('#post-article p', 'Krub', mobile ? 18 : 20, mobile ? 1.68 : 1.8);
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
    assert.equal(style.gradient, element !== control);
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
    const link = page.locator(`#mobile-menu a[href="/${path}"]`);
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
    ['/about/', ['.about-hero__profile']],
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
    assert.equal(await page.locator('#activity .destinations a svg').count(), 4);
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
test('Orbit controls work with the keyboard and pause ambient motion', async t => {
  const page = await open(t, '/', 1200, { reducedMotion: 'no-preference' });
  const orbit = page.locator('.orbit');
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
    () => getComputedStyle(document.querySelector('.destinations a')).opacity === '1'
  );
});

test('homepage keeps all four archive links available on touch and uses static localized routes', async t => {
  const page = await open(t, '/', 1024, { hasTouch: true, locale: 'th-TH' });
  const links = page.locator('#activity .destinations a');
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
  await page.goto(origin + '/projects/');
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

test('responsive navbar shares one search trigger and current section', async t => {
  const page = await open(t, '/blog/');
  const search = page.locator('#site-nav .search-trigger');
  assert.equal(await search.count(), 1);
  for (const width of [1200, 1100, 960, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await search.locator('kbd').isVisible(), width >= 1100);
    assert.equal(await search.locator('span').isVisible(), width >= 960);
    assert.ok(
      await page.locator('#site-nav').evaluate(nav => {
        const bounds = nav.getBoundingClientRect();
        return [...nav.querySelectorAll('a, button')].every(control => {
          const rect = control.getBoundingClientRect();
          return !rect.width || (rect.left >= bounds.left && rect.right <= bounds.right);
        });
      })
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#menu-toggle').click();
  const current = page.locator('#mobile-menu [aria-current="page"]');
  await current.waitFor();
  assert.equal(await current.innerText(), 'Blog');
  assert.equal(await current.evaluate(el => getComputedStyle(el).borderRadius), '10px');
  assert.deepEqual(
    await current.evaluate(el => {
      const line = getComputedStyle(el, '::before');
      return [line.borderRadius, line.left, line.right];
    }),
    ['0px', '10px', '10px']
  );
  assert.equal(
    await page
      .locator('#mobile-menu ul')
      .evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length),
    2
  );
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.id === 'menu-toggle');
  await search.click();
  await page.locator('.search-modal').waitFor();
});

test('navbar highlights only the current link and remembers the visitor theme', async t => {
  const page = await open(t, '/blog/');
  const links = page.locator('#nav-list a');
  assert.equal(await links.locator('svg').count(), 5);
  const active = page.locator('#nav-list a[aria-current]');
  await links.nth(1).hover();
  const style = link =>
    link.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.backgroundColor, css.borderRadius, getComputedStyle(el, '::before').boxShadow];
    });
  const [fill, radius, rule] = await style(active);
  assert.equal(radius, '0px');
  assert.match(rule, /44, 97, 206/);
  assert.deepEqual(await style(links.nth(1)), [fill, '0px', 'none']);
  assert.equal(
    (await active.boundingBox()).height,
    (await page.locator('#site-nav').boundingBox()).height
  );
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.goto('/th/blog/agentic-workflows/');
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme),
    'light'
  );
  for (const width of [960, 1000, 1100, 1150, 1160, 1200]) {
    await page.setViewportSize({ width, height: 844 });
    const nav = await page.locator('#site-nav').boundingBox();
    const theme = await page.locator('#navbar-theme').boundingBox();
    assert.ok(theme.x + theme.width <= nav.x + nav.width, 'Thai navbar at ' + width);
  }
  await page.locator('#navbar-theme').click();
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
});

test('mobile menu transitions only for pointer input with motion enabled', async t => {
  const page = await open(t, '/blog/', 390, { reducedMotion: 'no-preference' });
  const toggle = page.locator('#menu-toggle');
  const menu = page.locator('#mobile-menu');
  await page.evaluate(() => {
    document.querySelector('#mobile-menu').addEventListener('transitionrun', event => {
      if (event.target.id === 'mobile-menu' && event.propertyName === 'transform')
        event.target.dataset.transitioned = 'true';
    });
  });
  await toggle.click();
  await page.locator('#mobile-menu[data-transitioned]').waitFor();
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  await toggle.press('Enter');
  await menu.waitFor();
  assert.equal(await menu.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  await menu.waitFor();
  assert.equal(await menu.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
});

test('Utility footer keeps localized links aligned and hands off the floating control', async t => {
  const page = await open(t, '/');
  const footer = page.locator('.site-footer');
  for (const home of ['/', '/th/']) {
    const thai = home === '/th/';
    for (const path of [home, thai ? '/th/blog/agentic-workflows/' : '/blog/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const contact = footer.locator('a[href$="#contact"]');
      assert.equal(await contact.count(), 0);
      if (path === home) assert.equal(await page.locator('#contact a').count(), 5);
      assert.equal(await footer.locator('.home').getAttribute('href'), home);
      assert.equal(
        await footer.locator('.site-footer__top').innerText(),
        thai ? 'กลับขึ้นด้านบน' : 'Back to top'
      );
      assert.equal(
        await footer.locator('.webring').innerText(),
        thai ? 'วงแหวนเว็บไทย' : 'Thai Webring'
      );
      assert.ok(
        await footer.locator('img').evaluateAll(imgs => imgs.every(img => img.naturalWidth > 0))
      );
      for (const light of [true, false]) {
        await page.evaluate(
          light => document.documentElement.classList.toggle('light', light),
          light
        );
        for (const width of [320, 390, 600, 768, 800, 801, 1024, 1200]) {
          await page.setViewportSize({ width, height: 844 });
          const valid = await footer.evaluate(el => {
            const box = e => e.getBoundingClientRect();
            const row = box(el.querySelector('.site-footer__main'));
            const links = [...el.querySelectorAll('a')].map(box);
            return (
              el.scrollWidth <= el.clientWidth &&
              links.every(
                r =>
                  r.width >= 44 &&
                  r.height >= 44 &&
                  r.left >= row.left - 1 &&
                  r.right <= row.right + 1
              ) &&
              (innerWidth <= 800
                ? [...el.querySelectorAll('.identity, nav')].every(group => {
                    const rect = box(group);
                    return Math.abs(rect.left + rect.right - row.left - row.right) < 2;
                  })
                : Math.abs(links[0].left - row.left) < 1 &&
                  Math.abs(links.at(-1).right - row.right) < 1)
            );
          });
          assert.ok(valid, path + ' ' + width + ' light=' + light);
        }
      }
      await page.evaluate(() => window.scrollTo(0, 500));
      await page.locator('[data-scroll-top][data-visible="true"]').waitFor();
      await footer.scrollIntoViewIfNeeded();
      await page.locator('[data-scroll-top][inert]').waitFor({ state: 'attached' });
      await footer.locator('.site-footer__top').click();
      assert.equal(await page.evaluate(() => scrollY), 0);
      assert.ok(await page.locator('#site-header .site-logo-link:focus').count());
    }
  }
});

test('Utility footer peeks on hover and honors keyboard and motion preferences', async t => {
  const page = await open(t, '/', 1200, { reducedMotion: 'no-preference' });
  const logo = page.locator('.site-footer .home');
  const top = page.locator('.site-footer__top');
  const animation = () => logo.evaluate(el => getComputedStyle(el, '::before').animationName);
  await logo.hover();
  assert.match(await animation(), /browline-peek/);
  await top.click();
  assert.ok(await top.locator('svg').evaluate(el => el.getAnimations().length > 0));
  await page.waitForFunction(() => scrollY === 0);
  await top.scrollIntoViewIfNeeded();
  await top.press('Enter');
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await logo.hover();
  assert.equal(await animation(), 'none');
  assert.equal(await logo.evaluate(el => getComputedStyle(el, '::after').opacity), '1');
});

test('site search retries a failed index request without losing the query', async t => {
  const page = await open(t, '/', 390);
  let offline = true;
  await page.route('**/search.json', route =>
    offline ? route.fulfill({ status: 503 }) : route.continue()
  );
  await page.reload();
  const input = await search(page, 'Flutter');
  const dialog = page.getByRole('dialog', { name: 'Site Search' });
  await dialog.getByRole('alert').waitFor();
  offline = false;
  await dialog.getByRole('button', { name: 'Retry' }).click();
  await dialog.getByRole('row').first().waitFor();
  assert.equal(await input.inputValue(), 'Flutter');
  assert.ok(await input.evaluate(el => el === document.activeElement));
  await input.fill('z'.repeat(120));
  await dialog.getByRole('button', { name: 'Edit search' }).waitFor();
  assert.ok(
    await dialog.locator('.search-modal__content').evaluate(el => el.scrollWidth <= el.clientWidth)
  );
});
