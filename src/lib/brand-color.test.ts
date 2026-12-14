import test from 'node:test';
import assert from 'node:assert/strict';
import { readBrandColor } from './brand-color.ts';

test('browser metadata follows the single opaque CSS brand color', () => {
  assert.equal(readBrandColor(':root { --pittawat-blue: #123Abc; }'), '#123Abc');
  for (const source of [
    '',
    '--pittawat-blue: red;',
    '--pittawat-blue: #11223344;',
    '--pittawat-blue: #123456; --pittawat-blue: #654321;',
  ]) {
    assert.throws(() => readBrandColor(source));
  }
});
