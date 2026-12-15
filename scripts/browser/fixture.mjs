import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import process from 'node:process';
import { before, after, describe } from 'node:test';
import { preview } from 'astro';
import { chromium, firefox, webkit } from 'playwright';

let traceCounter = 0;

function resolveConcurrency() {
  const raw = process.env.BROWSER_CONCURRENCY;
  if (raw !== undefined) {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Math.min(4, availableParallelism());
}

// Each test owns its browser context. Register the tests and shared preview
// hooks inside one suite so parallel tests still use a single browser.
export function browserSuite(name, register) {
  describe(name, { concurrency: resolveConcurrency() }, register);
}

export function launch() {
  if (process.env.SITE_BROWSER === 'firefox') return firefox.launch();
  if (process.env.SITE_BROWSER === 'webkit') return webkit.launch();
  return chromium.launch(
    existsSync(chromium.executablePath()) || process.env.CI ? {} : { channel: 'chrome' }
  );
}

export function start() {
  const fixture = {};
  before(async () => {
    fixture.server = await preview({
      outDir: process.env.BUILD_DIR ?? 'dist',
      server: { host: '127.0.0.1', port: 0 },
      logLevel: 'silent',
    });
    fixture.origin = 'http://127.0.0.1:' + fixture.server.port;
    fixture.browser = await launch();
  });
  after(async () => {
    await fixture.browser?.close();
    await fixture.server?.stop();
  });
  return fixture;
}

export async function testPage(fixture, t, width, options = {}) {
  const page = await fixture.browser.newPage({
    baseURL: fixture.origin,
    viewport: { width, height: 844 },
    reducedMotion: 'reduce',
    ...options,
  });
  page.setDefaultTimeout(5000);
  if (process.env.CI) await page.context().tracing.start({ screenshots: true, snapshots: true });
  t.after(async () => {
    try {
      if (process.env.CI) {
        const traceId = ++traceCounter;
        await page.context().tracing.stop(
          t.passed
            ? {}
            : {
                path:
                  'output/playwright/traces/' +
                  traceId +
                  '-' +
                  t.name.replace(/[^a-z0-9-]/gi, '_') +
                  '.zip',
              }
        );
      }
    } finally {
      await page.close();
    }
  });
  return page;
}
