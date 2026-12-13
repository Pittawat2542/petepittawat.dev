import assert from 'node:assert/strict';
import test from 'node:test';

import { siteCopyEn } from '../data/site/copy.ts';
import { buildPageSearchItems } from './search-page-items.ts';

test('page search follows navigation order and uses the listing descriptions', () => {
  const items = buildPageSearchItems(siteCopyEn);
  assert.deepEqual(
    items.map(item => [item.id, item.localizedUrl, item.description]),
    siteCopyEn.nav.links.map(({ key, href }) => [
      `page:${key}`,
      href,
      siteCopyEn.listingPages[key].searchDescription,
    ])
  );
});
