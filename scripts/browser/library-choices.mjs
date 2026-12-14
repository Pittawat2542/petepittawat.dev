import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, visit, button } from './library.mjs';
test('Select supports floating choices, validation, disabled state and reset', async t => {
  const page = await open(t, '/components/Select/', 390);
  const select = page.locator('.stage.new select');
  const appearance = (variant, state) =>
    page
      .getByRole('group', { name: variant + ', ' + state, exact: true })
      .getByRole('combobox')
      .evaluate(el => ({
        opacity: getComputedStyle(el.closest('.demo-field')).opacity,
        cursor: getComputedStyle(el).cursor,
        fill: getComputedStyle(el.closest('.field')).backgroundColor,
      }));
  const rest = await appearance('Required', 'Rest');
  assert.deepEqual(rest, await appearance('Default', 'Rest'));
  assert.equal(rest.opacity, '1');
  assert.equal(rest.cursor, 'pointer');
  const disabled = await appearance('Required', 'Disabled');
  assert.equal(disabled.cursor, 'not-allowed');
  assert.ok(Number(disabled.opacity) < 1);
  assert.equal(await select.evaluate(el => el.validity.valueMissing), true);
  await page.locator('.stage.new .choice-trigger').click();
  await page
    .locator('.stage.new')
    .getByRole('option', { name: /Most posts/ })
    .click();
  assert.equal(await select.inputValue(), 'count');
  assert.equal(await select.evaluate(el => el.validity.valid), true);
  assert.ok(await page.locator('[data-preview="Disabled"] select').first().isDisabled());
  await button(page, 'Reset').click();
  assert.equal(await select.inputValue(), '');
});

test('required Select and Label share the same raised error-colored marker', async t => {
  const page = await open(t, '/components/Label/');
  const marker = () =>
    page
      .getByRole('group', { name: 'Required, Rest', exact: true })
      .locator('label sup.required-mark[aria-hidden=true]')
      .evaluate(el => {
        const style = getComputedStyle(el);
        return [el.textContent, style.color, style.verticalAlign, style.marginInlineStart];
      });
  const label = await marker();
  assert.equal(label[0], '*');
  assert.ok(parseFloat(label[2]) > 0);
  await visit(page, '/components/Select/');
  assert.deepEqual(await marker(), label);
  assert.equal(
    await page
      .locator('.stage.new')
      .getByRole('combobox', { name: 'Sort by', exact: true })
      .count(),
    1
  );
  assert.equal(
    await page.locator('[data-preview="Rest"] select:not(:required, [multiple])').count(),
    1
  );
});

test('secondary controls cannot change the primary field state', async t => {
  const page = await open(t, '/components/Input/');
  for (const name of ['Input', 'Textarea', 'Select']) {
    await visit(page, '/components/' + name + '/');
    const field = page.locator('.stage.new .glass-input');
    const styles = () =>
      field.evaluate(el => {
        const style = getComputedStyle(el);
        return [
          style.borderColor,
          style.backgroundColor,
          style.pointerEvents,
          style.opacity,
          getComputedStyle(el.parentElement).opacity,
        ];
      });
    await page.mouse.move(1, 1);
    const rest = await styles();
    await field.hover();
    const hover = await styles();
    assert.notEqual(rest[0], hover[0], name);
    await field.evaluate(el => {
      const action = document.createElement('button');
      action.disabled = true;
      action.setAttribute('aria-invalid', 'true');
      el.append(action);
    });
    assert.deepEqual(await styles(), hover, name);
    await page.mouse.move(1, 1);
    assert.deepEqual(await styles(), rest, name);
  }
});

test('field hover and keyboard focus use one shared border', async t => {
  const page = await open(t, '/components/Select/');
  for (const name of ['Select', 'Input', 'Textarea']) {
    await visit(page, '/components/' + name + '/');
    const control = page.locator('.stage.new .glass-input > :is(input, textarea, .choice-trigger)');
    const border = () =>
      control.evaluate(el => {
        const field = getComputedStyle(el.parentElement);
        const inner = getComputedStyle(el);
        return {
          color: field.borderColor,
          width: field.borderWidth,
          outline: field.outlineStyle,
          shadow: field.boxShadow,
          innerBorder: inner.borderWidth,
          innerOutline: inner.outlineStyle,
        };
      });
    await page.mouse.move(1, 1);
    const rest = await border();
    await control.hover();
    const hover = await border();
    assert.notEqual(hover.color, rest.color, name);
    assert.equal(hover.width, '1px');
    assert.equal(hover.innerBorder, '0px');
    assert.equal(hover.innerOutline, 'none');
    assert.equal(hover.outline, 'none');
    assert.notEqual(hover.shadow, 'none');
    assert.notEqual(hover.shadow, rest.shadow);
    await control.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    assert.ok(await control.evaluate(el => el.matches(':focus-visible')), name);
    assert.deepEqual(await border(), hover, name);
    await page.mouse.move(1, 1);
    assert.deepEqual(await border(), hover, name);
  }
});

const selectedCorners = list =>
  list.locator('[aria-selected=true]').evaluateAll(rows =>
    rows.map(row => {
      const style = getComputedStyle(row);
      return [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
      ].map(r => parseFloat(r) > 0);
    })
  );
const isolated = [true, true, true, true];
const firstInRun = [true, true, false, false];
const lastInRun = [false, false, true, true];

test('multiple Select retains separate choices and resets to the example', async t => {
  const page = await open(t, '/components/Select/');
  const group = page.getByRole('group', { name: 'Multiple, Filled' });
  const trigger = group.getByRole('combobox');
  await trigger.click();
  const list = group.getByRole('listbox');
  const selected = () => list.locator('[aria-selected=true] [data-option-label]').allTextContents();
  assert.deepEqual(await selected(), ['Design', 'Writing']);
  assert.deepEqual(await selectedCorners(list), [isolated, isolated]);
  await list.getByRole('option', { name: /Research/ }).click();
  assert.deepEqual(await selectedCorners(list), [
    firstInRun,
    [false, false, false, false],
    lastInRun,
  ]);
  await list.getByRole('option', { name: /Research/ }).click();
  assert.deepEqual(await selectedCorners(list), [isolated, isolated]);
  await list.getByRole('option', { name: /Research/ }).click();
  await list.getByRole('option', { name: /Writing/ }).click();
  assert.deepEqual(await selectedCorners(list), [firstInRun, lastInRun]);
  assert.deepEqual(await selected(), ['Design', 'Research']);
  assert.ok(await list.getByRole('option', { name: /Archived/ }).isDisabled());
  await trigger.press('Escape');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  assert.ok(
    await page.getByRole('group', { name: 'Multiple, Disabled' }).getByRole('combobox').isDisabled()
  );
  await button(page, 'Reset').click();
  assert.deepEqual(await trigger.locator('.choice-chip').allTextContents(), ['Design', 'Writing']);
  assert.equal(await trigger.locator('.choice-chip svg').count(), 2);
});

test('SelectItem examples are expanded and independently selectable', async t => {
  const page = await open(t, '/components/Select/');
  const states = page.getByRole('region', { name: 'SelectItem states' });
  const single = states.getByRole('listbox', { name: 'Single selection' });
  const multi = states.getByRole('listbox', { name: 'Multiple selections' });
  const values = list => list.locator('[aria-selected=true] [data-option-label]').allTextContents();
  assert.ok(await states.isVisible());
  assert.deepEqual(await values(single), ['Design']);
  assert.deepEqual(await values(multi), ['Design', 'Web development', 'Photography']);
  for (const list of [single, multi]) {
    assert.ok(await list.getByRole('option', { name: /Archived/ }).isDisabled());
    assert.equal(await list.locator('[data-example]').count(), 2);
  }
  await single.focus();
  await single.press('ArrowDown');
  await single.press('Enter');
  assert.deepEqual(await values(single), ['Research']);
  assert.equal(await single.locator('[data-example]').count(), 0);
  for (const topic of ['Design', 'Web development', 'Writing'])
    await multi.getByRole('option', { name: new RegExp(topic) }).click();
  assert.deepEqual(await values(multi), ['Writing', 'Photography']);
  assert.deepEqual(await values(single), ['Research']);
  await button(states, 'Reset items').click();
  assert.deepEqual(await values(single), ['Design']);
  assert.deepEqual(await values(multi), ['Design', 'Web development', 'Photography']);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await states.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('Combobox searches labels and descriptions and supports keyboard selection', async t => {
  const page = await open(t, '/components/Combobox/', 390);
  const input = page.locator('.stage.new').getByRole('combobox');
  await input.fill('no match here');
  await page.getByRole('status').filter({ hasText: 'No matches' }).waitFor();
  await input.fill('engineering');
  assert.equal(await input.getAttribute('aria-activedescendant'), null);
  assert.equal(await page.getByRole('option').count(), 1);
  await input.press('Enter');
  assert.equal(await input.inputValue(), 'Web development');
  await input.fill('Design');
  await input.press('Escape');
  assert.equal(await input.inputValue(), 'Web development');
  const multiple = page.getByRole('group', { name: 'Multiple, Rest' }).getByRole('combobox');
  await multiple.fill('Design');
  await multiple.press('Enter');
  await multiple.fill('Writing');
  await multiple.press('Enter');
  await multiple.press('Tab');
  assert.equal(await multiple.inputValue(), 'Design, Writing');
});

test('touch choices fit the viewport and commit without a modifier', async t => {
  const page = await open(t, '/components/Select/?mode=new', 390);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const field = page.getByRole('group', { name: 'Multiple, Rest' });
  const trigger = field.getByRole('combobox');
  async function tap(target) {
    await target.scrollIntoViewIfNeeded();
    const box = await target.boundingBox();
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await tap(trigger);
  const panel = field.getByRole('listbox');
  await panel.waitFor();
  const box = await panel.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 900);
  await tap(panel.getByRole('option', { name: /Design/ }));
  await tap(panel.getByRole('option', { name: /Research/ }));
  assert.deepEqual(await trigger.locator('.choice-chip').allTextContents(), ['Design', 'Research']);
  await tap(trigger);
  await panel.waitFor({ state: 'hidden' });
});

test('SelectItemGroup keeps native optgroups and filters out empty groups', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const demos = page.getByRole('region', { name: 'Groups and submenus' });
  const trigger = demos.getByRole('combobox', { name: 'Grouped choices' });
  const native = demos.locator('select[name=topic]');
  assert.deepEqual(
    await native.locator('optgroup').evaluateAll(groups => groups.map(g => g.label)),
    ['Creative', 'Engineering', 'Archive']
  );
  assert.ok(await native.locator('optgroup[label=Archive]').isDisabled());
  await trigger.click();
  assert.equal(await demos.getByRole('group').count(), 3);
  assert.ok(await demos.getByRole('option', { name: 'Legacy projects' }).isDisabled());
  await trigger.press('End');
  await trigger.press('Enter');
  assert.equal(await native.inputValue(), 'research');
  const search = demos.getByRole('combobox', { name: 'Search groups' });
  await search.fill('creative');
  assert.equal(await demos.getByRole('group').count(), 1);
  assert.equal(await demos.getByRole('option').count(), 2);
  await search.press('Enter');
  await search.fill('web');
  await search.press('Enter');
  await search.press('Escape');
  assert.equal(await search.inputValue(), 'Interfaces, Web development');
  await search.click();
  await demos.getByRole('option', { name: 'Photography' }).click();
  assert.deepEqual(await selectedCorners(demos.getByRole('listbox')), [
    firstInRun,
    lastInRun,
    isolated,
  ]);
});

test('hovering a category opens an aligned flyout without moving the parent menu', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const trigger = page.getByRole('combobox', { name: 'Submenu' });
  await trigger.click();
  const tree = page.getByRole('tree');
  const before = await tree.boundingBox();
  const engineering = tree.getByRole('treeitem', { name: 'Engineering' });
  await engineering.hover();
  const web = tree.getByRole('treeitem', { name: 'Web development' });
  await web.waitFor();
  assert.deepEqual(await tree.boundingBox(), before);
  const row = await engineering.boundingBox();
  const child = await web.boundingBox();
  assert.ok(Math.abs(row.y - child.y) <= 1);
  assert.ok(child.x >= before.x + before.width || child.x + child.width <= before.x);
  assert.ok(child.x >= 0 && child.x + child.width <= page.viewportSize().width);
  assert.equal(await tree.getByRole('button', { name: /Back from/ }).count(), 0);
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await tree.getByRole('treeitem', { name: 'Creative' }).hover();
  const photo = tree.getByRole('treeitem', { name: 'Photography' });
  await photo.waitFor();
  assert.equal(await web.count(), 0);
  await photo.click();
  assert.equal(await trigger.textContent(), 'Photography');
  assert.equal(await tree.isVisible(), false);
});

test('nested Select navigates between levels and submits the chosen leaf', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const demos = page.getByRole('region', { name: 'Groups and submenus' });
  const trigger = demos.getByRole('combobox', { name: 'Submenu' });
  const value = demos.locator('select[name=category]');
  await trigger.click();
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await trigger.press('ArrowDown');
  await trigger.press('ArrowDown');
  await trigger.press('ArrowRight');
  const tree = demos.getByRole('tree');
  assert.equal(await tree.getAttribute('data-split'), 'true');
  await tree.getByRole('treeitem', { name: 'Web development' }).waitFor();
  await trigger.press('Escape');
  assert.ok(await tree.isVisible());
  assert.equal(await value.inputValue(), '');
  await trigger.press('ArrowRight');
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await trigger.press('ArrowDown');
  await trigger.press('ArrowDown');
  await trigger.press('Enter');
  assert.equal(await value.inputValue(), 'research');
  assert.equal(await trigger.textContent(), 'Research');
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger.click();
  await tree.getByRole('treeitem', { name: 'Creative' }).click();
  assert.equal(await tree.getAttribute('data-split'), 'false');
  const box = await tree.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390);
  await tree.getByRole('button', { name: 'Back from Creative' }).click();
  await tree.getByRole('treeitem', { name: 'Engineering' }).click();
  await tree.getByRole('treeitem', { name: 'Web development' }).click();
  assert.equal(await value.inputValue(), 'web');
});

test('pointer opening leaves focus on the trigger and nests the selected corners', async t => {
  const page = await open(t, '/components/Select/?mode=new', 390);
  for (const pageName of ['Select', 'Combobox']) {
    await visit(page, '/components/' + pageName + '/?mode=new');
    const group = page.getByRole('group', { name: 'Multiple, Filled' });
    const trigger = group.getByRole('combobox');
    assert.equal(await group.locator('.choice-chip svg').count(), 2);
    await trigger.click();
    const list = group.getByRole('listbox');
    assert.ok(await trigger.evaluate(el => document.activeElement === el));
    assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
    assert.equal(await list.locator('[data-active=true]').count(), 0);
    const [outer, inner, padding] = await list.evaluate(el => {
      const panel = getComputedStyle(el);
      const item = getComputedStyle(el.querySelector('[aria-selected=true]'));
      return [panel.borderTopLeftRadius, item.borderTopLeftRadius, panel.paddingLeft].map(
        parseFloat
      );
    });
    assert.ok(inner > 0);
    assert.equal(outer, inner + padding);
    assert.equal(await list.locator('[aria-selected=true] .choice-mark').count(), 2);
    for (const selected of [true, false]) {
      const mark = list.locator(`[aria-selected=${selected}] .choice-mark`).first();
      const [radius, shape] = await mark.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.borderTopLeftRadius, style.getPropertyValue('corner-top-left-shape')];
      });
      assert.equal(radius, '8px');
      // Verify the shared inner radius drives both checked and unchecked marks.
      const themedRadius = await mark.evaluate(el => {
        el.style.setProperty('--radius-inner', '5px');
        const value = getComputedStyle(el).borderTopLeftRadius;
        el.style.removeProperty('--radius-inner');
        return value;
      });
      assert.equal(themedRadius, '5px');
      if (shape) assert.match(shape, /^(squircle|superellipse\(2\))$/);
    }
    await trigger.press('ArrowDown');
    assert.equal(await list.locator('[data-active=true]').count(), 1);
    await trigger.press('Escape');
    assert.ok(await group.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
});

test('Select animates pointer transitions and keeps keyboard and reduced motion immediate', async t => {
  const page = await open(t, '/components/Select/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const stage = page.locator('.stage.new');
  const trigger = stage.getByRole('combobox');
  const panel = stage.locator('.choice-panel');
  const duration = () => panel.evaluate(el => getComputedStyle(el).transitionDuration);
  await trigger.click();
  assert.match(await duration(), /0\.18s/);
  await trigger.click();
  await panel.waitFor({ state: 'hidden' });
  await trigger.press('Enter');
  assert.equal(await duration(), '0s');
  await trigger.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  assert.equal(await panel.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
});
