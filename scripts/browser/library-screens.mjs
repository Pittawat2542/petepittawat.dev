import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, visit, button } from './library.mjs';
test('archive preview filters, recovers and fits a phone', async t => {
  const page = await open(t, '/components/Archive/', 390);
  const preview = page.frameLocator('.archive-preview iframe');
  const lead = preview.locator('[data-featured-list]');
  await lead.waitFor();
  await preview.locator('[data-toggle-filters]').click();
  await preview.getByRole('searchbox', { name: 'Search topics' }).fill('web');
  await preview.locator('[data-topic="Web"]').click();
  assert.equal(await lead.isVisible(), false);
  assert.equal(await preview.locator('[data-grid-list] > li:visible').count(), 8);
  await preview.getByRole('searchbox').fill('missing-nonexistent');
  await preview.getByRole('button', { name: 'Clear search and filters' }).click();
  await lead.waitFor();
  assert.ok(await preview.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
});

test('Navbar consolidates old links and previews the mobile menu', async t => {
  const page = await open(t, '/components/Header/?mode=new');
  await page.waitForURL('**/components/Navbar/?mode=new');
  const preview = page.locator('.navbar-preview .new');
  const mobile = page.frameLocator('iframe[title="Mobile navbar"]');
  const desktop = page.frameLocator('iframe[title="Desktop navbar"]');
  const menu = mobile.locator('#mobile-menu');
  await menu.waitFor();
  assert.equal(await menu.locator('[aria-current]').innerText(), 'Blog');
  await desktop.locator('#nav-list a').nth(1).click();
  assert.equal(await desktop.locator('#nav-list [aria-current]').innerText(), 'Projects');
  await desktop.locator('#navbar-theme').click();
  assert.equal(
    await desktop.locator('html').evaluate(el => getComputedStyle(el).colorScheme),
    'dark'
  );
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await preview.evaluate(
        stage =>
          stage.scrollHeight <= stage.clientHeight + 1 && stage.scrollWidth <= stage.clientWidth + 1
      ),
      'All navbar states fit at ' + width
    );
  }
  await mobile.locator('#menu-toggle').click();
  await menu.waitFor({ state: 'hidden' });
  await mobile.locator('#menu-toggle').click();
  await menu.waitFor();
  for (const id of ['MobileMenu', 'SearchButton', 'SiteLogo']) {
    await visit(page, '/components/' + id + '/');
    await page.waitForURL('**/components/Navbar/');
  }
});

test('Footer previews both layouts and languages from legacy links', async t => {
  const page = await open(t, '/components/FooterSocialLink/?mode=new');
  await page.waitForURL('**/components/Footer/?mode=new');
  const previews = ['Desktop', 'Mobile'].map(size =>
    page.frameLocator('iframe[title="' + size + ' Footer"]')
  );
  for (const preview of previews) {
    await preview.getByRole('link', { name: 'Back to top' }).waitFor();
    assert.equal(await preview.getByRole('link', { name: 'Get in touch' }).count(), 0);
  }
  await button(page, 'ไทย').click();
  for (const preview of previews) {
    await preview.getByRole('link', { name: 'กลับขึ้นด้านบน' }).waitFor();
    assert.equal(await preview.getByRole('link', { name: 'ติดต่อผม' }).count(), 0);
  }
  await visit(page, '/components/FooterWebringLink/');
  await page.waitForURL('**/components/Footer/');
});

test('SearchModal shares the site dialog across eight example states', async t => {
  const page = await open(t, '/components/SearchHeader/?mode=new');
  await page.waitForURL('**/components/SearchModal/?mode=new');
  const controls = page.getByRole('group', { name: 'Search state' });
  const demo = page.frameLocator('iframe[title="Interactive site search"]');
  const input = demo.getByRole('combobox', { name: 'Universal search' });
  await demo.getByText('Suggested pages').waitFor();
  await button(controls, 'With history').click();
  await button(demo, 'Use recent search AI').click();
  await demo.getByRole('row').first().waitFor();
  await button(demo, 'Clear search').click();
  await button(demo, 'Clear recent searches').click();
  await button(demo, 'Use recent search AI').waitFor({ state: 'hidden' });
  await button(controls, 'Results').click();
  await demo.getByRole('row').nth(3).waitFor();
  await input.press('ArrowDown');
  const second = demo.getByRole('row').nth(1);
  assert.equal(await input.getAttribute('aria-activedescendant'), await second.getAttribute('id'));
  const title = await second.getByRole('heading').textContent();
  await input.press('Enter');
  await demo.getByText('Opened ' + title).waitFor();
  await button(controls, 'Filtered').click();
  await demo.getByText('2 results').waitFor();
  await demo.getByRole('combobox', { name: 'Filters, 2 selected' }).click();
  assert.equal(await demo.getByRole('option').locator('.choice-icon svg').count(), 6);
  await demo.getByRole('option', { name: 'All 5' }).click();
  await demo.getByText('5 results').waitFor();
  const blog = demo.getByRole('option', { name: 'Blog 1' });
  await blog.click();
  assert.equal(await blog.getAttribute('aria-selected'), 'true');
  await demo.getByRole('option', { name: 'Talks 1' }).click();
  await page.keyboard.press('Escape');
  await demo.getByRole('combobox', { name: 'Filters, 2 selected' }).waitFor();
  await demo.getByText('2 results').waitFor();
  await button(controls, 'Tag search').click();
  await demo.getByRole('button', { name: /^#Agents / }).click();
  assert.equal(await input.inputValue(), '#Agents');
  await button(controls, 'No matches').click();
  await demo.getByRole('status').filter({ hasText: '1 result for “Flutter”' }).waitFor();
  await button(demo, 'Clear filters').click();
  await demo.getByText('1 result').waitFor();
  assert.equal(await input.inputValue(), 'Flutter');
  await input.fill('#evaluation');
  await button(demo, 'Search without #').click();
  assert.equal(await input.inputValue(), 'evaluation');
  await demo.getByRole('row').first().waitFor();
  await input.fill('nonesuchzzz');
  await button(demo, 'Edit search').click();
  assert.ok(
    await input.evaluate(
      el =>
        el === document.activeElement &&
        el.selectionStart === 0 &&
        el.selectionEnd === el.value.length
    )
  );
  await button(controls, 'Loading').click();
  await demo.getByText('Loading search results').waitFor({ state: 'attached' });
  await button(controls, 'Error').click();
  await demo.getByRole('alert').filter({ hasText: 'Search couldn’t load' }).waitFor();
  assert.ok(await demo.getByRole('combobox', { name: 'Filters' }).isDisabled());
  await button(demo, 'Retry').click();
  await demo.getByText('5 results').waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  const dialog = demo.getByRole('dialog');
  assert.equal(await dialog.locator('.glass-input').evaluate(el => el.offsetHeight), 46);
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  await input.press('Escape');
  await button(demo, 'Open search').click();
  await dialog.waitFor();
  await visit(page, '/components/SearchResultList/');
  await page.waitForURL('**/components/SearchModal/#SearchResultList');
  await page.locator('#SearchResultList').waitFor();
});
