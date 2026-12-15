import assert from 'node:assert/strict';
import test from 'node:test';

import { socialLinks } from './social-links.ts';

test('every social link has an explicit brand icon source', () => {
  assert.ok(socialLinks.length > 0);

  for (const link of socialLinks) {
    assert.ok(link.brandIcon.path, `${link.label} is missing an icon configuration`);
  }
});

test('social link labels match the marks supplied to BrandIcon', () => {
  for (const link of socialLinks) {
    assert.equal(link.brandIcon.title, link.label);
  }
});
