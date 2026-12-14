import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture, open, visit, button } from './library.mjs';
test('legacy blog components lead to shared controls and artwork', async t => {
  const page = await open(t, '/components/BlogLanguageSwitcher/?mode=new');
  await page.waitForURL('**/components/SegmentedControl/?mode=new');
  const control = page.getByRole('group', { name: 'Select language' });
  await control.getByRole('button', { name: 'ภาษาไทย' }).click();
  assert.equal(await control.getByRole('button', { pressed: true }).innerText(), 'ไทย');
  for (const legacy of ['BlogCover', 'BlogCoverBackground', 'BlogCoverDecorations']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/Cover/?mode=new');
    await page.frameLocator('.stage.new iframe').locator('.card-cover img').waitFor();
  }
});

test('Layout and Cards have separate galleries and preserve old links', async t => {
  const page = await open(t, '/components/?category=Container', 390);
  const labels = [
    'Card',
    'Cover',
    'Blog card',
    'Collection card',
    'Project card',
    'Talk card',
    'Publication card',
  ];
  const captions = page.locator('article.card .caption a');
  assert.deepEqual(await captions.allTextContents(), labels);
  await visit(page, '/components/?category=Cards');
  assert.deepEqual(await captions.allTextContents(), labels);
  await visit(page, '/components/?category=Layout');
  assert.deepEqual(await captions.allTextContents(), ['Page container']);
  for (const [oldId, target] of Object.entries({
    EditorialPageHero: '/foundations/typography/',
    PageHeader: '/foundations/typography/',
    PageWithHero: '/screens/topics/',
    BaseLayout: '/screens/home/',
    BaseHead: '/screens/home/',
    PageBackdrop: '/foundations/layout/',
    RevealController: '/foundations/motion/',
  })) {
    await page.goto('/components/' + oldId + '/?mode=new');
    await page.waitForURL('**' + target + '?mode=new');
  }
  for (const legacy of ['GlassCard', 'Panel']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/Card/?mode=new#BasicCard');
    await page.locator('#BasicCard .stage.new').waitFor();
  }
  await page.locator('.links a[href^="/screens/about/"]').click();
  await page.locator('.links a[href^="/components/BasicCard/"]').waitFor();
});

test('Card shows static, linked and action states on desktop and mobile', async t => {
  const page = await open(t, '/components/Card/');
  const sheet = page.locator('#comparison .card-states.state-sheet');
  await sheet.getByRole('heading', { name: 'Card variants and states' }).waitFor();
  assert.equal(await sheet.locator('.state-cell[role=group]').count(), 9);
  assert.equal(
    await sheet.getByRole('group', { name: 'Basic, Focus' }).innerText(),
    'Not focusable'
  );
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const selector of [
      '[data-variant="Media"][data-state="Focus"]',
      '[data-state="Focus"] .site-button',
    ]) {
      const target = sheet.locator(selector);
      assert.equal(await target.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    }
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  await button(page, 'Dark mode').click();
  await sheet.getByRole('group', { name: 'Featured, Hover' }).waitFor();
  await visit(page, '/components/Card/?mode=current');
  await sheet.waitFor({ state: 'hidden' });
});

test('Top media fills the card to its inside edges and leaves the body inset', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  await page.getByText('Featured card', { exact: true }).click();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const mode of ['Image', 'Fallback']) {
      await button(page.getByRole('group', { name: 'Media cover' }), mode).click();
      const covers = page.locator('.new .card-surface > .art:visible');
      assert.equal(await covers.count(), 8);
      assert.ok(
        await covers.evaluateAll(images =>
          images.every(image => {
            const card = image.parentElement;
            const rect = card.getBoundingClientRect();
            const media = image.getBoundingClientRect();
            const title = card.querySelector('.title').getBoundingClientRect();
            const css = getComputedStyle(card);
            return (
              Math.abs(media.top - rect.top - parseFloat(css.borderTopWidth)) < 1 &&
              Math.abs(media.left - rect.left - parseFloat(css.borderLeftWidth)) < 1 &&
              Math.abs(rect.right - media.right - parseFloat(css.borderRightWidth)) < 1 &&
              media.height > 0 &&
              title.left > media.left &&
              title.top > media.bottom &&
              css.overflow === 'hidden'
            );
          })
        ),
        mode + ' at ' + width
      );
    }
  }
  await visit(page, '/components/?mode=new&category=Cards');
  const preview = page.locator('.gallery .stage.new:has(.card-copy)');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await preview.scrollIntoViewIfNeeded();
    assert.ok(await preview.evaluate(el => el.scrollHeight <= el.clientHeight));
  }
});

test('Horizontal cards fill the left edge and keep actions on the right', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const layout = page.getByRole('group', { name: 'Card layout' });
  assert.equal(await button(layout, 'Vertical').getAttribute('aria-pressed'), 'true');
  await button(layout, 'Horizontal').press('Space');
  const cards = page.locator('#comparison .card-surface:has(> .art)');
  assert.equal(await cards.count(), 7);
  for (const width of [390, 900, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const mode of ['Image', 'Fallback']) {
      await button(page.getByRole('group', { name: 'Media cover' }), mode).click();
      assert.ok(
        await cards.evaluateAll(items =>
          items.every(card => {
            const rect = card.getBoundingClientRect();
            const image = card.querySelector('.art').getBoundingClientRect();
            const title = card.querySelector('.title').getBoundingClientRect();
            const action = card.querySelector('button, .blue').getBoundingClientRect();
            return (
              Math.abs(image.left - rect.left - 1) < 1 &&
              Math.abs(image.top - rect.top - 1) < 1 &&
              Math.abs(rect.bottom - image.bottom - 1) < 1 &&
              image.width > 0 &&
              image.right < title.left &&
              image.right < action.left &&
              action.right <= rect.right &&
              card.scrollWidth <= card.clientWidth
            );
          })
        ),
        mode + ' at ' + width
      );
    }
  }
  await button(layout, 'Vertical').click();
  assert.equal(await page.locator('#comparison.horizontal-cards').count(), 0);
});

test('Media cover switches between image and fallback without resizing', async t => {
  const page = await open(t, '/components/CardVisualPanel/?mode=new', 390);
  await page.waitForURL('**/components/Card/?mode=new');
  const picker = page.getByRole('group', { name: 'Media cover' });
  await picker.waitFor();
  assert.equal(await page.getByText('Card artwork', { exact: true }).count(), 0);
  const covers = page.locator('#comparison a.card-surface .art');
  const sizes = () =>
    covers.evaluateAll(els =>
      els.map(el => {
        const { width, height } = el.getBoundingClientRect();
        return [width, height];
      })
    );
  assert.equal(await covers.count(), 4);
  await page.evaluate(() => document.fonts.ready);
  const initial = await sizes();
  await button(picker, 'Fallback').press('Space');
  assert.equal(await button(picker, 'Fallback').getAttribute('aria-pressed'), 'true');
  assert.ok(
    await covers.evaluateAll(els =>
      els.every(
        el =>
          getComputedStyle(el).backgroundImage.includes('radial-gradient') &&
          getComputedStyle(el.querySelector('use')).display === 'none'
      )
    )
  );
  assert.deepEqual(await sizes(), initial);
  assert.equal(await page.locator('[data-variant=Featured] .card-cover').count(), 0);
  await button(picker, 'Image').click();
  assert.equal(await page.locator('#comparison .card-cover').count(), 0);
  assert.deepEqual(await sizes(), initial);
});

test('Cards and inputs share borders and retain their own glass across states', async t => {
  const page = await open(t, '/components/Input/?mode=new');
  const appearance = locator =>
    locator.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const css = getComputedStyle(el);
      return {
        fill: css.backgroundColor,
        border: css.borderColor,
        blur: css.backdropFilter,
        shadow: css.boxShadow,
      };
    });
  const state = (label, selector) =>
    page.getByRole('group', { name: label, exact: true }).locator(selector);
  for (const dark of [false, true]) {
    if (dark) {
      await visit(page, '/components/Input/?mode=new');
      await button(page, 'Dark mode').click();
    }
    await page.mouse.move(1, 1);
    const field = await appearance(state('Default, Rest', '.field'));
    const hover = await appearance(state('Default, Hover', '.field'));
    const focus = await appearance(state('Default, Focus', '.field'));
    await visit(page, '/components/Card/?mode=new');
    const media = state('Media, Rest', 'a');
    const rest = await appearance(media);
    assert.equal(rest.border, field.border);
    assert.equal(rest.shadow, field.shadow);
    if (dark) assert.deepEqual(rest, field);
    else {
      assert.match(field.fill, /\/ 0\.2\)/);
      assert.notEqual(field.fill, rest.fill);
    }
    await media.hover();
    const raised = await appearance(media);
    assert.notEqual(raised.shadow, rest.shadow);
    assert.deepEqual(raised, {
      ...rest,
      fill: dark ? hover.fill : rest.fill,
      border: hover.border,
      shadow: raised.shadow,
    });
    await page.mouse.move(1, 1);
    await media.focus();
    assert.deepEqual(await appearance(media), { ...rest, border: focus.border });
    const featured = state('Featured, Rest', 'article');
    await featured.locator('button').hover();
    assert.deepEqual(await appearance(featured), raised);
    await page.mouse.move(1, 1);
    await featured.locator('button').focus();
    assert.deepEqual(await appearance(featured), { ...rest, border: focus.border });
    const basic = state('Basic, Rest', '.card-surface');
    await basic.hover();
    assert.deepEqual(await appearance(basic), rest);
  }
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  const solid = await appearance(state('Media, Rest', 'a'));
  assert.equal(solid.blur, 'none');
  assert.doesNotMatch(solid.fill, /\/ 0\./);
});

test('Featured card hover highlights View details without activating it', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const card = page.getByRole('group', { name: 'Featured, Rest' }).locator('article');
  const details = card.getByRole('button');
  const appearance = () =>
    details.evaluate(async el => {
      await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
      const css = getComputedStyle(el);
      return [css.backgroundColor, css.color, css.boxShadow, css.translate];
    });
  const rest = await appearance();
  await card.locator('.art').hover();
  const grouped = await appearance();
  assert.notEqual(grouped[0], rest[0]);
  assert.notEqual(grouped[3], rest[3]);
  await details.hover();
  assert.deepEqual(await appearance(), grouped);
  await card.locator('.title').click();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.mouse.move(1, 1);
  assert.deepEqual(await appearance(), rest);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.locator('.title').hover();
  const reduced = await appearance();
  assert.equal(reduced[0], grouped[0]);
  assert.equal(reduced[3], rest[3]);
});

test('Linked card lifts on hover, settles on press and respects reduced motion', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const card = page.locator('#comparison .stage.new a.card-surface');
  const position = () =>
    card.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      return el.getBoundingClientRect().top;
    });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.mouse.move(1, 1);
  await card.scrollIntoViewIfNeeded();
  const initial = await position();
  await card.hover();
  assert.equal(await position(), initial - 3);
  await page.mouse.down();
  assert.equal(await position(), initial);
  await page.mouse.move(1, 1);
  await page.mouse.up();
  assert.equal(await position(), initial);
  await page.keyboard.press('Tab');
  await card.focus();
  assert.equal(await card.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.evaluate(el => el.blur());
  const rest = await position();
  const shadow = () => card.evaluate(el => getComputedStyle(el).boxShadow);
  const initialShadow = await shadow();
  await card.hover();
  assert.equal(await card.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  assert.equal(await position(), rest);
  assert.notEqual(await shadow(), initialShadow);
});

test('BlogCard compares three layouts with localized content, generated art and link states', async t => {
  const page = await open(t, '/components/BlogCard/?mode=new');
  const main = page.locator('.blog-preview .stage.new');
  const card = main.locator('a.blog-card');
  const choices = page.locator('.blog-options .blog-card');
  assert.equal(await choices.count(), 3);
  const tag = card.locator('.site-tag');
  assert.equal(await tag.innerText(), '#AI');
  const tagColor = () => tag.evaluate(el => getComputedStyle(el).color);
  const aiColor = await tagColor();
  const picker = main.getByRole('combobox', { name: 'Tag' });
  await picker.selectOption('Flutter');
  assert.equal(await tag.innerText(), '#Flutter');
  assert.notEqual(await tagColor(), aiColor);
  await picker.selectOption('AI');
  assert.equal(await card.locator('.lucide-calendar, .lucide-clock-3').count(), 2);
  assert.doesNotMatch(await card.innerText(), /English/);
  await card.locator('img').waitFor();
  const mask = () => card.locator('.card-art').evaluate(el => getComputedStyle(el).maskImage);
  assert.match(await mask(), /linear-gradient/);
  assert.equal(await card.getAttribute('href'), '/blog/the-common-language-of-knowledge/');
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of ['Standard', 'Featured', 'Compact']) {
      await button(main, name).click();
      assert.equal(await main.locator('ul').getAttribute('data-layout'), name);
      assert.equal(await card.locator('.media-card__media').count(), name === 'Compact' ? 0 : 1);
      if (name === 'Featured') assert.equal((await mask()).includes('to right'), width === 1360);
      await card.locator('.lucide-calendar').waitFor();
      if (name === 'Compact') {
        const calendar = await card.locator('.lucide-calendar').boundingBox();
        const clock = await card.locator('.lucide-clock-3').boundingBox();
        const action = await card.locator('.blog-card__action .blog-card__detail').boundingBox();
        assert.ok(Math.abs(action.y + action.height / 2 - calendar.y - calendar.height / 2) < 1);
        assert.ok(action.x > clock.x + clock.width);
        const label = await card
          .locator('.blog-card__action .blog-card__detail > span')
          .boundingBox();
        assert.equal(label.width > 1, width === 1360);
        if (width === 390) assert.equal(action.width, action.height);
        assert.ok(clock.x > calendar.x && Math.abs(clock.y - calendar.y) < 1);
        const badge = await card.locator('.site-badge').boundingBox();
        const box = await card.boundingBox();
        const heading = await card.locator('h3').boundingBox();
        assert.ok(box.x + box.width - badge.x - badge.width < 24);
        assert.ok(badge.y - box.y < 24);
        assert.ok(heading.x + heading.width <= badge.x);
      } else {
        const cover = await card.locator('.media-card__media').boundingBox();
        const badge = await card.locator('.media-card__badges .site-badge').boundingBox();
        assert.ok(Math.abs(cover.x + cover.width - badge.x - badge.width - 12) < 1);
        assert.ok(Math.abs(badge.y - cover.y - 12) < 1);
      }
      assert.ok(
        await main.evaluate(
          el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
        )
      );
    }
  }
  await button(main, 'Featured').click();
  await button(main, 'Fallback').click();
  assert.ok(await card.locator('.card-cover img').isHidden());
  assert.match(
    await card.locator('.card-cover').evaluate(el => getComputedStyle(el).backgroundImage),
    /gradient/
  );
  await button(main, 'ไทย').click();
  assert.equal(await card.getAttribute('href'), '/th/blog/the-common-language-of-knowledge/');
  await main.getByLabel('Series').check();
  await card.getByText(/2\/5/).waitFor();
  await main.getByLabel('External').check();
  assert.equal(await card.getAttribute('target'), '_blank');
  assert.match(await card.getAttribute('href'), /^https:\/\/opentyphoon\.ai\//);
  for (const state of ['Hover', 'Focus', 'Rest']) {
    await button(page.getByRole('group', { name: 'Card state' }), state).click();
    assert.equal(await page.locator('.blog-options [data-state="' + state + '"]').count(), 3);
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await card.locator('h3').hover();
  const arrow = card.locator('.blog-card__arrow');
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.blog-preview .stage.new .blog-card__arrow'))
        .translate === '3px -3px' &&
      getComputedStyle(document.querySelector('.blog-preview .stage.new .card-cover')).scale ===
        '1.035'
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await arrow.evaluate(el => getComputedStyle(el).translate), 'none');
  await page.goto('/components/BlogCardImage/?mode=new');
  await page.waitForURL('**/components/BlogCard/?mode=new');
});

test('Library search respects active dialogs, nested Escape and saved input', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new', 390);
  const dialog = page.getByRole('dialog');
  for (const trigger of [
    button(page, 'Navigation'),
    page.locator('#comparison .media-card__details'),
  ]) {
    await trigger.click();
    await dialog.waitFor();
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('[data-slot="dialog-content"]').count(), 1);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  }
  await page.keyboard.press('Control+k');
  const field = dialog.getByRole('searchbox');
  await field.and(page.locator(':focus')).waitFor();
  await field.fill('button');
  const select = dialog.getByRole('combobox', { name: 'Collection' });
  await select.click();
  await page.keyboard.press('Escape');
  assert.equal(await select.getAttribute('aria-expanded'), 'false');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await button(page, 'Search').click();
  assert.equal(await field.inputValue(), 'button');
  await visit(page, '/components/SearchDialogContent/?mode=new');
  await page.waitForURL('**/components/SearchModal/?mode=new');
});

test('Dialog traps focus, dismisses outside and restores the opener', async t => {
  const page = await open(t, '/components/Dialog/?mode=new');
  const trigger = page.locator('#comparison').getByRole('button', { name: 'View details' });
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  const overlay = page.locator('.site-dialog-overlay');
  await trigger.click();
  await dialog.waitFor();
  for (const el of [dialog, overlay]) {
    assert.equal(await el.evaluate(node => getComputedStyle(node).backdropFilter), 'blur(14px)');
    assert.equal(await el.evaluate(node => getComputedStyle(node).animationName), 'none');
  }
  assert.match(
    await dialog.evaluate(node => getComputedStyle(node).backgroundImage),
    /linear-gradient/
  );
  const body = dialog.locator('.dialog-body');
  await body.locator('p').evaluate(p => {
    p.textContent = p.textContent.repeat(50);
  });
  assert.ok(await body.evaluate(el => el.scrollHeight > el.clientHeight));
  assert.ok(await dialog.evaluate(el => el.scrollHeight === el.clientHeight));
  const close = button(dialog, 'Close details');
  await close.focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(
    await dialog.getByRole('link', { name: 'Talks' }).evaluate(el => el === document.activeElement)
  );
  await page.keyboard.press('Tab');
  assert.ok(await close.evaluate(el => el === document.activeElement));
  await dialog.getByRole('heading', { name: 'Research tools' }).click();
  assert.ok(await dialog.isVisible());
  await page.mouse.click(12, 12);
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('aria-haspopup') === 'dialog'
  );
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await trigger.click();
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), 'dialog-in');
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  await overlay.waitFor({ state: 'hidden' });
});

test('Card links and details work with keyboard and pointer', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const sheet = page.locator('.state-sheet.card-states');
  const media = sheet.getByRole('group', { name: 'Media, Rest' }).getByRole('link');
  const border = () => media.evaluate(el => getComputedStyle(el).borderColor);
  const rest = await border();
  for (const link of [page.locator('#comparison .stage.new a.card-surface'), media]) {
    await link.getByText('Read more').hover();
    assert.equal(await link.evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
  }
  assert.notEqual(await border(), rest);
  const trigger = sheet.getByRole('group', { name: 'Featured, Rest' }).getByRole('button');
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await trigger.and(page.locator(':focus')).waitFor();
  await trigger.click();
  await dialog.getByRole('button', { name: 'Close details' }).click();
  await dialog.waitFor({ state: 'hidden' });
  // Wait for the dialog to restore focus before sending a key to a different link.
  await trigger.and(page.locator(':focus')).waitFor();
  await media.press('Enter');
  await page.waitForURL('**/screens/publications/');
});

test('Card details keep the heading and resources visible while reading', async t => {
  const page = await open(t, '/components/CardDetailsTemplate/?mode=new', 390);
  await page.locator('#CardDetailsTemplate button').click();
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await dialog.waitFor();
  const body = dialog.locator('.card-details-modal__body');
  await body.locator('p').evaluate(p => {
    p.textContent = p.textContent.repeat(30);
  });
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const bounds = () =>
      dialog.evaluate(el =>
        ['header', 'footer'].map(selector => el.querySelector(selector).getBoundingClientRect().top)
      );
    const before = await bounds();
    assert.ok(
      await body.evaluate(el => {
        el.scrollTop = el.scrollHeight;
        return el.scrollTop > 0;
      })
    );
    assert.deepEqual(await bounds(), before);
    assert.ok(await dialog.evaluate(el => el.scrollWidth === el.clientWidth));
    await dialog.getByRole('link', { name: 'Talks' }).waitFor();
    await body.evaluate(el => {
      el.scrollTop = 0;
    });
  }
});

test('ItemList transitions reverse on pointer input and skip keyboard and reduced motion', async t => {
  const page = await open(t, '/components/ItemList/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const list = page.getByRole('group', { name: 'Inline, Resources' });
  const toggle = list.getByRole('button');
  const item = list.locator('[data-card-overflow-item]').nth(1);
  const properties = () =>
    item.evaluate(el =>
      el
        .getAnimations()
        .map(a => a.transitionProperty)
        .sort()
    );
  const settle = () =>
    item.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
  // A short transition can finish before Playwright returns from click().
  const clickAndRecord = async () => {
    await item.evaluate(el => {
      window.itemTransitions = [];
      el.ontransitionrun = event => {
        if (event.target === el) window.itemTransitions.push(event.propertyName);
      };
    });
    await toggle.click();
    await page.waitForFunction(() => window.itemTransitions.length > 0);
    return page.evaluate(() => window.itemTransitions.sort());
  };
  assert.deepEqual(await clickAndRecord(), ['opacity', 'transform']);
  await settle();
  assert.deepEqual(await clickAndRecord(), ['display', 'opacity', 'transform']);
  assert.ok(await item.evaluate(el => el.inert));
  await toggle.evaluate(el =>
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
  );
  await settle();
  assert.equal(await item.evaluate(el => getComputedStyle(el).opacity), '1');
  await toggle.press('Space');
  assert.deepEqual(await properties(), []);
  assert.ok(await item.isHidden());
  await toggle.press('Enter');
  assert.deepEqual(await properties(), []);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  assert.deepEqual(await properties(), []);
  assert.ok(await item.isHidden());
});

test('ItemList variants wrap, place ghost controls and expand independently', async t => {
  const page = await open(t, '/components/ItemList/?mode=new');
  const sheet = page.locator('.item-states');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const type of ['Badges', 'Resources']) {
      const group = variant => sheet.getByRole('group', { name: variant + ', ' + type });
      assert.equal(await group('Wrap').getByRole('button').count(), 0);
      for (const variant of ['Inline', 'Pinned']) {
        const list = group(variant);
        const more = button(list, '+2 more');
        assert.ok(await more.evaluate(el => el.classList.contains('site-button--subtle')));
        if (width === 1280) {
          const gap = await more.evaluate(
            el =>
              el.closest('.item-list-demo').getBoundingClientRect().right -
              el.getBoundingClientRect().right
          );
          assert.equal(gap < 1, variant === 'Pinned');
        }
        await more.click();
        const less = button(list, 'Show less');
        await less.waitFor();
        await list.getByText(type === 'Resources' ? 'Talks' : 'Data', { exact: true }).waitFor();
        assert.equal(await sheet.locator('[aria-expanded=true]').count(), 1);
        assert.ok(await list.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await less.press('Space');
        await more.waitFor();
      }
    }
  }
});

test('Link buttons keep hover on the whole control across the label and icon', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const card = page.locator('#comparison .collection-card');
  const link = card.locator('.collection-card__resources a').first();
  const feedback = () =>
    link.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.backgroundColor, css.color, css.textDecorationLine];
    });
  const rest = await feedback();
  await link.scrollIntoViewIfNeeded();
  const label = await link.getByText('Paper', { exact: true }).boundingBox();
  const icon = await link.locator('svg').first().boundingBox();
  await page.mouse.move(label.x + label.width / 2, label.y + label.height / 2);
  const hover = await feedback();
  assert.notEqual(hover[0], rest[0]);
  assert.equal(hover[2], 'none');
  await page.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2);
  assert.deepEqual(await feedback(), hover);
  assert.equal(await link.locator(':hover').count(), 0);
  await link.focus();
  assert.ok(await link.evaluate(el => el === document.activeElement));
});

test('Preview theme selects card and dialog artwork independently of the system', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const theme = button(page, 'Dark mode');
  const main = page.locator('#comparison');
  async function checkCover(image, dark) {
    const src = await image.evaluate(async img => {
      await img.decode();
      return new URL(img.currentSrc).pathname;
    });
    assert.match(src, /\.webp$/);
    assert.equal(src.endsWith('.light.webp'), !dark, src);
    // A larger dialog can select a different resolution of the same artwork.
    return src.replace('/cards/small/', '/cards/');
  }
  for (const kind of ['Project', 'Publication', 'Talk', 'Blog']) {
    if (kind === 'Blog') await visit(page, '/components/BlogCard/?mode=new');
    else await button(main, kind).click();
    for (const dark of [true, false]) {
      await page.emulateMedia({ colorScheme: dark ? 'light' : 'dark' });
      await theme.click();
      if (kind === 'Blog') {
        await checkCover(main.locator('.stage.new .blog-card img'), dark);
      } else {
        const src = await checkCover(main.locator('.collection-card .card-cover img'), dark);
        await main.locator('.media-card__details').click();
        assert.equal(
          await checkCover(page.getByRole('dialog').locator('.card-cover img'), dark),
          src
        );
        await page.keyboard.press('Escape');
      }
    }
  }
});

test('Collection cards default to direct links with topics and cover in details', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const main = page.locator('#comparison');
  const card = main.locator('.collection-card');
  const dialog = page.getByRole('dialog');
  for (const kind of ['Project', 'Publication', 'Talk']) {
    await button(main, kind).click();
    await button(main, 'Standard').click();
    assert.ok(
      await card.evaluate((el, name) => el.classList.contains(name + '-card'), kind.toLowerCase())
    );
    assert.equal(await card.locator('.media-card__badges').count(), 0);
    assert.equal(await button(main, 'Direct links').getAttribute('aria-pressed'), 'true');
    assert.equal(await card.locator('.site-tag').count(), 0);
    assert.ok(await card.locator('.collection-card__resources a:visible').count());
    await card.locator('.media-card__details').click();
    await dialog.waitFor();
    assert.equal(
      await dialog.locator('.card-details-modal__tags:first-child .site-tag').count(),
      4
    );
    assert.equal(await dialog.locator('header').innerText(), await card.locator('h3').innerText());
    await dialog.locator('header img').evaluate(img => img.decode());
    assert.ok(await dialog.locator('footer a.site-button--soft').count());
    if (kind === 'Talk') {
      const venue = 'Grande Centre Point Lumphini';
      assert.equal(await card.locator('.collection-card__meta span').last().innerText(), venue);
      const facts = dialog.locator('.collection-card__meta span');
      assert.equal(await facts.last().innerText(), venue);
      assert.equal(
        await facts.first().innerText(),
        await card.locator('.collection-card__meta span').first().innerText()
      );
      assert.equal((await facts.first().boundingBox()).y, (await facts.last().boundingBox()).y);
    }
    if (kind === 'Publication') {
      await dialog.getByText('Abstract', { exact: true }).waitFor();
      const byline = card.locator('.publication-byline');
      assert.deepEqual(await byline.locator(':scope > span').allTextContents(), [
        'Pakhapoom Sarapat+2 more',
        'Pittawat Taveekitworachai',
      ]);
      assert.equal(await byline.locator('img').count(), 1);
      assert.equal(await card.locator('[data-card-overflow-more]').count(), 0);
      const meta = dialog.locator('.collection-card__meta');
      assert.match(await meta.innerText(), /2026.*arXiv.*Preprint/s);
      const credits = dialog.locator('.publication-byline');
      assert.equal(await credits.locator('img').count(), 1);
      assert.equal(await credits.locator('.publication-byline__count').count(), 0);
      assert.equal(
        await credits.innerText(),
        'Pakhapoom Sarapat, Saksorn Ruangtanusak, Kunat Pipatanakul, Pittawat Taveekitworachai'
      );
      const owner = credits.locator('strong');
      assert.equal(await owner.innerText(), 'Pittawat Taveekitworachai');
      assert.ok(await owner.evaluate(el => Number(getComputedStyle(el).fontWeight) >= 700));
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await button(main, 'Featured Hover').click();
    assert.equal(await card.locator('.site-tag').count(), 0);
    assert.equal(await card.locator('[data-adaptive-overflow] button:visible').count(), 0);
    assert.ok(await card.evaluate(el => el.classList.contains('media-card--featured')));
    await button(main, 'Featured Focus').click();
    await card.locator('.media-card__details').click();
    await dialog.getByRole('button', { name: 'Close details' }).click();
    await dialog.waitFor({ state: 'hidden' });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const kind of ['Project', 'Publication', 'Talk']) {
    await visit(page, '/components/' + kind + 'Card/?mode=new');
    await main.getByLabel('Cover image').uncheck();
    assert.equal(await card.locator('.card-cover img').isVisible(), false);
    assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await card.locator('.media-card__details').click();
    await dialog.waitFor();
    await page.keyboard.press('Escape');
  }
});

test('ItemList mixes children and expands overflow in Core', async t => {
  const page = await open(t, '/components/ItemList/?mode=new', 390);
  const part = page.locator('#comparison .stage.new');
  await part.getByRole('link', { name: 'Publications' }).waitFor();
  await part.getByText('AI', { exact: true }).waitFor();
  const toggle = part.getByRole('button');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await part.getByText('Data', { exact: true }).waitFor();
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await part.getByText('Data', { exact: true }).waitFor({ state: 'hidden' });
  for (const legacy of ['CardTagList', 'MeasuredOverflowRow', 'CardActions']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/ItemList/?mode=new');
  }
});

test('Card actions open details on touch screens', async t => {
  const page = await fixture.browser.newPage({
    baseURL: fixture.origin,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  t.after(() => page.close());
  await visit(page, '/components/Card/?mode=new');
  await button(page.getByRole('group', { name: 'Media cover' }), 'Fallback').tap();
  await page.locator('.card-states .card-cover').first().waitFor();
  await button(page.getByRole('group', { name: 'Featured, Rest' }), 'View details').tap();
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await dialog.getByRole('button', { name: 'Close details' }).tap();
  await button(page.getByRole('group', { name: 'Featured, Rest' }), 'View details').tap();
  await dialog.getByRole('link', { name: 'Projects' }).tap();
  await page.waitForURL('**/screens/projects/');
});

test('component part links open the corresponding parent example', async t => {
  const page = await open(t, '/components/Card/');
  await page.goto('/components/MediaContentCard/?mode=new#CardDetailsTemplate');
  await page.waitForURL('**/components/Card/?mode=new#CardDetailsTemplate');
  await page.locator('#CardDetailsTemplate .stage.new').waitFor();
  await page.goto('/components/CardHeader/');
  await page.waitForURL('**/components/Card/');
  for (const [parent, part, count] of [
    ['Dialog', 'DialogTitle', 8],
    ['Dialog', 'DialogBody', 8],
    ['Dialog', 'DialogFooter', 8],
    ['Card', 'CardDetailsTemplate', 3],
    ['Select', 'SelectItem', 2],
    ['Select', 'SelectItemGroup', 2],
  ]) {
    await page.goto('/components/' + part + '/?mode=new');
    await page.waitForURL('**/components/' + parent + '/?mode=new#' + part);
    await page.locator('#' + part + ' .stage.new').waitFor();
    assert.equal(await page.locator('.component-parts details').count(), count);
    assert.equal(await page.locator('#comparison').count(), 1);
  }
});
