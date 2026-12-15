import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, search } from './site.mjs';
test('primary navigation links go directly to static pages and preserve back navigation', async t => {
  const page = await open(t, '/', 1440, { reducedMotion: 'no-preference' });
  for (const selector of ['#nav-list', '#mobile-menu']) {
    const paths = await page
      .locator(selector + ' a')
      .evaluateAll(links => links.map(a => a.pathname));
    assert.deepEqual(paths, ['/blog/', '/projects/', '/publications/', '/talks/', '/about/']);
  }
  await page.locator('#nav-list a[href="/blog/"]').click();
  await page.waitForURL('**/blog/');
  assert.equal(await page.locator('#nav-list [aria-current]').innerText(), 'Blog');
  await page.goBack();
  assert.equal(new URL(page.url()).pathname, '/');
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
  const hoverFill = 'rgba(248, 252, 255, 0.9)';
  assert.notEqual(fill, hoverFill);
  assert.deepEqual(await style(links.nth(1)), [hoverFill, '0px', 'none']);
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
  const animation = () =>
    logo
      .locator('.eye')
      .first()
      .evaluate(el => getComputedStyle(el).animationName);
  await logo.hover();
  assert.match(await animation(), /browline-peek/);
  // The arrow animation lasts 240 ms. Sample it in the click event before
  // Playwright returns from the scroll action on a busy runner.
  const [animated] = await Promise.all([
    top.evaluate(
      el =>
        new Promise(resolve => {
          el.addEventListener(
            'click',
            () => resolve(el.querySelector('svg').getAnimations().length > 0),
            { once: true }
          );
        })
    ),
    top.click(),
  ]);
  assert.ok(animated);
  await page.waitForFunction(() => scrollY === 0);
  await top.scrollIntoViewIfNeeded();
  await top.press('Enter');
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await logo.hover();
  assert.equal(await animation(), 'none');
  assert.equal(
    await logo
      .locator('.eyes')
      .first()
      .evaluate(el => getComputedStyle(el).opacity),
    '1'
  );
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
