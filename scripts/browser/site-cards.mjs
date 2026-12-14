import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open } from './site.mjs';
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
        return {
          fill: style.backgroundColor,
          image: style.backgroundImage,
          border: style.borderColor,
          shadow: style.boxShadow,
        };
      });
    await page.mouse.move(1, 1);
    const rest = await appearance();
    assert.match(rest.fill, /\/ 0\.\d+\)/);
    assert.notEqual(rest.shadow, 'none');
    await target.hover();
    const hover = await appearance();
    assert.equal(rest.image, 'none');
    assert.equal(hover.image, 'none');
    assert.notEqual(hover.fill, rest.fill);
    assert.notEqual(hover.border, rest.border);
    assert.notEqual(hover.shadow, rest.shadow);
    assert.equal(await card.evaluate(el => getComputedStyle(el).translate), 'none');
    await page.mouse.move(1, 1);
    await target.focus();
    assert.deepEqual(await appearance(), { ...rest, border: hover.border });
  }
});

test('Home links and collection actions share glass feedback in both themes', async t => {
  const page = await open(t, '/');
  const appearance = target =>
    target.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.backgroundImage, style.backdropFilter, style.boxShadow];
    });
  const states = async selector => {
    const target = page.locator(selector).first();
    await page.mouse.move(1, 1);
    const rest = await appearance(target);
    await target.hover();
    const hover = await appearance(target);
    await page.mouse.down();
    const pressed = await appearance(target);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    return { rest, hover, pressed };
  };
  const home = await states('#interests a[href="/about/"]');
  assert.equal(home.rest[0], 'rgba(0, 0, 0, 0)');
  assert.equal(home.hover[0], 'rgba(248, 252, 255, 0.9)');
  assert.equal(home.pressed[0], 'rgba(248, 252, 255, 0.97)');
  assert.equal(home.hover[1], 'none');
  assert.equal(home.pressed[1], 'none');
  assert.match(home.hover[2], /blur\(/);
  await page.goto('/talks/');
  for (const selector of [
    '.collection-card__resources a[download]',
    '.collection-card .media-card__details',
  ]) {
    assert.deepEqual(await states(selector + ':visible'), home);
  }
  await page.evaluate(() => document.documentElement.classList.add('light'));
  const slide = await states('.collection-card__resources a[download]:visible');
  assert.match(slide.hover[0], /\/ 0\.2\)/);
  await page.goto('/');
  await page.evaluate(() => document.documentElement.classList.add('light'));
  assert.deepEqual(await states('#interests a[href="/about/"]'), slide);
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

test('Mobile blog covers use smaller artwork in both themes', async t => {
  for (const colorScheme of ['dark', 'light']) {
    const page = await open(t, '/blog/', 412, {
      colorScheme,
      deviceScaleFactor: 1.75,
      javaScriptEnabled: false,
    });
    const image = page.locator('[data-featured-list] .card-cover img').first();
    const url = await image.evaluate(async img => {
      await img.decode();
      return new URL(img.currentSrc).pathname;
    });
    const original = await image.getAttribute('src');
    const small = original.replace('/cards/', '/cards/small/');
    assert.equal(url, colorScheme === 'light' ? small.replace(/\.webp$/, '.light.webp') : small);
  }
});
