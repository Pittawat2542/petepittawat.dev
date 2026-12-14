import { start, testPage } from './fixture.mjs';
export const fixture = start(false);
export async function open(t, path, width = 1440, options = {}) {
  const page = await testPage(fixture, t, false, width, options);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

export async function search(page, query) {
  await page.getByRole('button', { name: 'Open search' }).click();
  const input = page.getByRole('combobox', { name: 'Universal search' });
  await input.fill(query);
  return input;
}
