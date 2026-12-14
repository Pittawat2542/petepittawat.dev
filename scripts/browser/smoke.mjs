import { firefox, webkit } from 'playwright';
import { preview } from 'astro';
import assert from 'node:assert/strict';
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
try {
  for (const engine of [firefox, webkit]) {
    console.log(engine.name());
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({
        baseURL: 'http://127.0.0.1:' + server.port,
        reducedMotion: 'reduce',
      });
      await page.goto('/projects/');
      await page.locator('#navbar-theme').click();
      assert.ok(await page.locator('html.light').count());
      const trigger = page.locator('#navbar-search');
      await trigger.click();
      const field = page.getByRole('combobox', { name: 'Universal search' });
      await field.fill('Flutter');
      await page.getByRole('dialog').getByRole('row').first().waitFor();
      await field.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.id === 'navbar-search');
      const year = page.getByRole('combobox', { name: 'Filter by year' });
      await year.click();
      const option = page.getByRole('option', { name: '2025', exact: true });
      await option.click({ timeout: 5000 });
      await page.waitForURL(/year=2025/, { timeout: 5000 });
      await page.keyboard.press('Escape');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('.site-logo-link').click();
      await page.waitForURL('**/');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
