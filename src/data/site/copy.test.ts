import assert from 'node:assert/strict';
import test from 'node:test';

import { getSiteCopy } from './copy.ts';

test('returns the canonical English site copy for the default locale', () => {
  const copy = getSiteCopy('en');

  assert.equal(copy.home.interests, 'Research interests');
  assert.equal(copy.nav.links.find(link => link.key === 'about')?.label, 'About');
  assert.equal(copy.listingPages.projects.path, '/projects/');
  assert.equal(copy.listingPages.publications.academicServicesTitle, 'Academic service');
});

test('returns translated Thai copy for the Thai locale', () => {
  const thaiCopy = getSiteCopy('th');

  assert.equal(thaiCopy.home.interests, 'ความสนใจด้านการวิจัย');
  assert.equal(thaiCopy.nav.links.find(link => link.key === 'about')?.label, 'เกี่ยวกับ');
  assert.equal(thaiCopy.footer.backToTopLabel, 'กลับขึ้นด้านบน');
});
