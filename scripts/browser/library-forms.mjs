import { checkColors } from './colors.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, visit, button } from './library.mjs';
test('form previews support editing, variants and reset', async t => {
  const page = await open(t, '/components/Input/');
  const stage = page.locator('.stage.new');
  const sheet = page.locator('.state-sheet');
  const cell = name => sheet.getByRole('group', { name, exact: true });
  const input = stage.getByRole('textbox');
  const placeholderOpacity = field =>
    field.evaluate(el => getComputedStyle(el, '::placeholder').opacity);
  const border = field =>
    field.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(el);
      return [style.border, style.outlineStyle, style.boxShadow];
    });
  const frame = stage.locator('.field');
  const fill = field => field.evaluate(el => getComputedStyle(el).backgroundColor);
  const restFill = await fill(frame);
  await input.hover();
  const hover = await border(frame);
  assert.equal(await fill(frame), restFill);
  assert.equal(await fill(frame), await fill(cell('Default, Hover').locator('.field')));
  assert.equal(hover[1], 'none');
  assert.notEqual(hover[2], 'none');
  await input.click();
  assert.deepEqual(await border(frame), hover);
  await page.mouse.move(1, 1);
  assert.deepEqual(await border(frame), hover);
  assert.equal(await fill(frame), restFill);
  assert.deepEqual(await border(cell('Default, Focus').locator('.field')), hover);
  assert.deepEqual(await border(cell('Default, Hover').locator('.field')), hover);
  await input.clear();
  assert.equal(await placeholderOpacity(input), '0');
  await input.blur();
  assert.equal(await placeholderOpacity(input), '1');
  assert.equal(await placeholderOpacity(cell('Default, Focus').getByRole('textbox')), '0');
  await input.fill('pete@');
  assert.equal(await input.getAttribute('aria-invalid'), 'true');
  const modes = page.getByRole('group', { name: 'Input variant' });
  await button(modes, 'With icons').click();
  await button(sheet, 'Leading').click();
  assert.equal(await stage.locator('svg').count(), 1);
  await button(modes, 'Default').click();
  assert.equal(await stage.locator('svg').count(), 0);
  await button(sheet, 'Reset').click();
  assert.equal(await input.inputValue(), 'pete@example.com');
  assert.ok(await cell('Small, Disabled').getByRole('textbox').isDisabled());
  assert.ok(!(await cell('Large, Read only').getByRole('textbox').isEditable()));

  await button(modes, 'Search by tag').click();
  assert.equal(await stage.getByRole('searchbox').inputValue(), '#design');
  await button(modes, 'Search').click();
  await page.goto('/components/SearchInput/');
  await page.waitForURL('**/components/Input/?input=search');
  const search = stage.getByRole('searchbox');
  await search.fill('#design');
  await stage.locator('.lucide-tag').waitFor();
  await button(stage, 'Clear search').click();
  assert.ok(await search.evaluate(el => document.activeElement === el));
  assert.equal(await placeholderOpacity(search), '0');
  await search.fill('test');
  await search.press('Escape');
  assert.equal(await search.inputValue(), '');
  assert.equal(await sheet.getByRole('group', { name: 'Tone' }).count(), 0);
  assert.ok(await cell('Large, Tag').getByRole('searchbox').isVisible());

  await visit(page, '/components/Textarea/');
  await input.hover();
  assert.deepEqual(await border(frame), hover);
  await input.click();
  assert.deepEqual(await border(frame), hover);
  await page.mouse.move(1, 1);
  assert.deepEqual(await border(frame), hover);
  for (const variant of ['Fixed', 'Auto-grow', 'Limited']) {
    for (const state of ['Hover', 'Focus']) {
      assert.deepEqual(await border(cell(variant + ', ' + state).locator('.field')), hover);
    }
  }
  await input.fill('Hello');
  await stage.getByText('5 / 280').waitFor();
  const grow = cell('Auto-grow, Rest').getByRole('textbox');
  const height = (await grow.boundingBox()).height;
  await grow.fill('line\n'.repeat(6));
  assert.ok((await grow.boundingBox()).height > height);

  await visit(page, '/components/Label/');
  const required = cell('Required, Rest');
  assert.equal(await cell('Optional, Rest').locator('label').textContent(), 'Name');
  assert.equal(await required.locator('label').textContent(), 'Name*');
  assert.ok(
    await required.getByRole('textbox', { name: 'Name', exact: true }).evaluate(el => el.required)
  );
  await required.locator('sup').click();
  assert.ok(await required.getByRole('textbox').evaluate(el => document.activeElement === el));
  await page.keyboard.press('Tab');
  await required.getByText('Name is required').waitFor();

  await visit(page, '/components/Switch/');
  const toggle = stage.getByRole('switch').first();
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await button(sheet, 'Reset').click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  assert.ok(await cell('On, Disabled').getByRole('switch').isDisabled());

  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, '/components/Input/?input=search');
  for (const variant of ['Search', 'Search by tag', 'With icons', 'Default']) {
    await button(modes, variant).click();
    assert.ok(await modes.evaluate(el => el.scrollWidth <= el.clientWidth), variant);
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth), variant);
  }
  for (const c of components.filter(c => c.category === 'Forms')) {
    await visit(page, '/components/' + c.id + '/');
    assert.equal(await sheet.locator('h3').textContent(), c.id + ' states · Approved');
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth), c.id);
  }
});

test('read-only fields ignore the pointer and retain keyboard access', async t => {
  const page = await open(t, '/components/Input/');
  for (const path of ['Input/', 'Input/?input=search', 'Textarea/']) {
    await visit(page, '/components/' + path);
    const demos = page.locator('[data-preview="Read only"] .demo-field');
    assert.equal(
      await demos.locator('label .readonly-mark[aria-hidden="true"]').count(),
      await demos.count()
    );
    assert.equal(await page.locator('.readonly-mark').count(), await demos.count());
    const demo = demos.first();
    const control = demo.locator('input, textarea');
    const field = demo.locator('.field');
    const appearance = () =>
      field.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.borderColor, style.backgroundColor, style.boxShadow];
      });
    await demo.scrollIntoViewIfNeeded();
    await page.mouse.move(1, 1);
    const rest = await appearance();
    for (const target of await demo.locator('label, .field, input, textarea').all()) {
      const box = await target.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      assert.equal(await control.evaluate(el => el === document.activeElement), false, path);
      assert.deepEqual(await appearance(), rest);
    }
    await page.locator('[data-preview="Filled"] :is(input, textarea, button)').last().focus();
    await page.keyboard.press('Tab');
    assert.ok(await control.evaluate(el => el === document.activeElement), path);
    await page.keyboard.press('ControlOrMeta+a');
    assert.equal(
      await page.evaluate(() => window.getSelection().toString()),
      await control.inputValue(),
      path
    );
  }
});

test('form backgrounds blur in both themes and stay solid with reduced transparency', async t => {
  const page = await open(t, '/components/Input/');
  const surfaces = page.locator('.stage.new :is(.field, .glass-switch)');
  for (const c of components.filter(c => c.category === 'Forms')) {
    await visit(page, '/components/' + c.id + '/');
    const theme = button(page, 'Dark mode');
    for (const dark of [false, true]) {
      assert.equal(await theme.getAttribute('aria-pressed'), String(dark));
      const styles = await surfaces.evaluateAll(els =>
        els.map(el => {
          const style = getComputedStyle(el);
          return [style.backdropFilter, style.backgroundColor];
        })
      );
      assert.ok(styles.length);
      for (const [filter, color] of styles) {
        assert.match(filter, /blur\(/, c.id);
        assert.match(color, /\/ 0\.\d+\)/, c.id);
      }
      if (c.id === 'Textarea') {
        const fill = field =>
          field.evaluate(async el => {
            await Promise.all(el.getAnimations().map(animation => animation.finished));
            return getComputedStyle(el).backgroundColor;
          });
        for (const variant of ['Fixed', 'Auto-grow', 'Limited']) {
          const field = state =>
            page
              .getByRole('group', { name: variant + ', ' + state, exact: true })
              .locator('.field');
          const target = field('Rest');
          await page.mouse.move(1, 1);
          const rest = await fill(target);
          await target.hover();
          const hover = await fill(target);
          if (dark) assert.notEqual(hover, rest);
          else assert.equal(hover, rest);
          assert.equal(hover, await fill(field('Hover')));
        }
      }
      await theme.click();
    }
  }
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  assert.equal(await surfaces.first().evaluate(el => getComputedStyle(el).backdropFilter), 'none');
  assert.doesNotMatch(
    await surfaces.first().evaluate(el => getComputedStyle(el).backgroundColor),
    /\/ 0\./
  );
});

test('Primary, soft and subtle buttons share glass across interaction states', async t => {
  const page = await open(t, '/components/Button/');
  const surface = target =>
    target.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const { backgroundColor, backgroundImage, backdropFilter } = getComputedStyle(el);
      return { backgroundColor, backgroundImage, backdropFilter };
    });
  for (const dark of [false, true]) {
    if (dark) await button(page, 'Dark mode').click();
    await page.mouse.move(1, 1);
    const glass = await surface(page.locator('.button-set .site-button--soft').first());
    assert.match(glass.backgroundColor, /\/ 0\.\d+\)/);
    assert.match(glass.backdropFilter, /blur\(/);
    let hover;
    for (const variant of ['primary', 'soft', 'subtle']) {
      const target = page.locator('.button-set .site-button--' + variant).first();
      const rest = await surface(target);
      if (variant === 'subtle') assert.equal(rest.backgroundColor, 'rgba(0, 0, 0, 0)');
      else assert.deepEqual(rest, glass);
      await target.hover();
      hover ??= await surface(target);
      assert.deepEqual(await surface(target), hover);
      if (dark) assert.equal(hover.backgroundColor, 'rgba(248, 252, 255, 0.9)');
      else assert.deepEqual(hover, glass);
      await page.mouse.move(1, 1);
      assert.deepEqual(await surface(target), rest);
      for (const state of ['focus', 'pressed']) {
        const preview = page
          .locator(`.state-sheet .site-button--${variant}[data-preview="${state}"]`)
          .first();
        const actual = await surface(preview);
        if (dark && state === 'pressed') {
          assert.notEqual(actual.backgroundColor, hover.backgroundColor);
          assert.notEqual(actual.backgroundColor, glass.backgroundColor);
          assert.equal(actual.backdropFilter, glass.backdropFilter);
        } else assert.deepEqual(actual, variant === 'subtle' ? hover : glass);
      }
    }
  }
});

test('Core and Forms hover feedback reverses and respects reduced motion', async t => {
  const page = await open(t, '/components/Button/');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  async function settled(target, property, pseudo = null) {
    return target.evaluate(
      async (el, [key, part]) => {
        await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
        return getComputedStyle(el, part).getPropertyValue(key);
      },
      [property, pseudo]
    );
  }
  const cases = [
    ['Button', '.site-button', 'translate'],
    ['Badge', '.site-badge', 'box-shadow'],
    ['BrandIcon', '.brand-icon svg', 'translate'],
    ['Separator', '.site-rule', 'background-color'],
    ['Input', '.field', 'border-color'],
    ['Input', '.field', 'box-shadow'],
    ['Textarea', '.field', 'border-color'],
    ['Textarea', '.field', 'box-shadow'],
    ['Label', 'label', 'color'],
    ['Switch', '.switch-thumb', 'transform'],
  ];
  for (const [id, selector, property, pseudo] of cases) {
    await visit(page, '/components/' + id + '/');
    const target = page.locator('.stage.new ' + selector).first();
    const rest = await settled(target, property, pseudo);
    await target.hover();
    assert.notEqual(await settled(target, property, pseudo), rest, id);
    await page.mouse.move(1, 1);
    assert.equal(await settled(target, property, pseudo), rest, id);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const toggle = page.locator('.stage.new .switch-thumb').first();
  await toggle.hover();
  assert.equal(await settled(toggle, 'transform'), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visit(page, '/components/Tooltip/');
  const trigger = button(page, 'Preview tooltip');
  for (const side of ['Top', 'Left', 'Right', 'Bottom']) {
    await button(page, side).click();
    await trigger.hover();
    const hint = page.locator('[data-slot=tooltip-content][data-side=' + side.toLowerCase() + ']');
    assert.equal(await settled(hint, 'opacity'), '1');
    await page.keyboard.press('Escape');
    await hint.waitFor({ state: 'hidden' });
  }
});

test('switch tracks a drag, snaps to the nearest end and still accepts clicks', async t => {
  const page = await open(t, '/components/Switch/');
  const track = page.locator('.stage.new').getByRole('switch').last();
  const thumb = track.locator('.switch-thumb');
  const checked = () => track.getAttribute('aria-checked');
  const box = await thumb.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const bounds = await track.boundingBox();
  const travel = bounds.width - box.width - 2 * (box.x - bounds.x);
  assert.ok(box.width < box.height);
  const icon = track.locator('svg:visible');
  const offIcon = await icon.boundingBox();
  assert.ok(Math.abs(offIcon.x - box.x - box.width) < 1);
  const fill = () => thumb.evaluate(el => getComputedStyle(el).backgroundColor);
  const rest = await fill();
  assert.match(rest, /\/ 0\.88\)/);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 7, y);
  assert.notEqual(await fill(), rest);
  assert.ok(Math.abs((await thumb.boundingBox()).x - box.x - 7) < 1);
  await page.mouse.up();
  assert.equal(await checked(), 'false');
  await page.mouse.down();
  await page.mouse.move(x + travel + 45, y, { steps: 4 });
  assert.ok(Math.abs((await thumb.boundingBox()).x - box.x - travel) < 1);
  await page.mouse.up();
  assert.equal(await checked(), 'true');
  const onIcon = await icon.boundingBox();
  assert.ok(Math.abs(onIcon.x + onIcon.width - (await thumb.boundingBox()).x) < 1);
  await page.mouse.move(x + travel, y);
  await page.mouse.down();
  await page.mouse.move(x, y);
  await page.mouse.up();
  assert.equal(await checked(), 'false');
  await thumb.click();
  assert.equal(await checked(), 'true');
  await track.press('Space');
  assert.equal(await checked(), 'false');
});

test('touch switch drags can be cancelled without toggling', async t => {
  const page = await open(t, '/components/Switch/', 390);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const track = page.locator('.stage.new').getByRole('switch').last();
  await track.scrollIntoViewIfNeeded();
  const box = await track.locator('.switch-thumb').boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  async function touch(type, offset) {
    await session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: offset === undefined ? [] : [{ x: x + offset, y }],
    });
  }
  for (const end of ['touchCancel', 'touchEnd']) {
    await touch('touchStart', 0);
    await touch('touchMove', 26);
    await page.locator('.stage.new [data-dragging]').waitFor();
    await touch(end);
    await page.locator('.stage.new [data-dragging]').waitFor({ state: 'detached' });
    assert.equal(await track.getAttribute('aria-checked'), String(end === 'touchEnd'));
  }
  await touch('touchStart', 0);
  await touch('touchEnd');
  assert.equal(await track.getAttribute('aria-checked'), 'false');
});

import components from '../../docs/app/src/components/catalog.json' with { type: 'json' };

test('live badges consume the production status pairs in both preview themes', async t => {
  const page = await open(t, '/components/Badge/?mode=new');
  await checkColors(page, true);
  await button(page, 'Dark mode').click();
  await page.locator('html.dark').waitFor({ state: 'attached' });
  await checkColors(page, true);
});
