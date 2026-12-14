import { browserSuite } from './browser/fixture.mjs';

browserSuite('Design library', async () => {
  await import('./browser/library-catalog.mjs');
  await import('./browser/library-forms.mjs');
  await import('./browser/library-cards.mjs');
  await import('./browser/library-choices.mjs');
  await import('./browser/library-screens.mjs');
});
