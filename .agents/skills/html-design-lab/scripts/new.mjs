import process from 'node:process';
import { URL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const [mode, name] = process.argv.slice(2);
if (
  !['comparator', 'tool'].includes(mode) ||
  !name ||
  !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)
) {
  throw new Error('Usage: node new.mjs <comparator|tool> <kebab-case-name>');
}
const folder = new URL('../../../../output/design-lab/', import.meta.url);
const file = new URL(name + '.html', folder);
const title = name.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase());
const template = await readFile(new URL('../assets/lab.html', import.meta.url), 'utf8');
const html = template
  .replaceAll('../../../../', '../../')
  .replaceAll('Reading width', title)
  .replace('data-mode="comparator"', 'data-mode="' + mode + '"');
await mkdir(folder, { recursive: true });
await writeFile(file, html, { flag: 'wx' });
process.stdout.write(file.href + '\n');
