import { browserSuite } from './browser/fixture.mjs';

browserSuite('Site', async () => {
  await import('./browser/site-layout.mjs');
  await import('./browser/site-archives.mjs');
  await import('./browser/site-cards.mjs');
  await import('./browser/blog-og.mjs');
  await import('./browser/site-reading.mjs');
  await import('./browser/site-home.mjs');
  await import('./browser/site-filters.mjs');
  await import('./browser/site-navigation.mjs');
  await import('./browser/site-interactions.mjs');
  await import('./browser/site-regressions.mjs');
});
