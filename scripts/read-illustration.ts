import fs from 'node:fs/promises';
import path from 'node:path';

export async function readIllustration(
  key: string,
  collection: 'blog' | 'projects' | 'talks' | 'publications' = 'blog'
) {
  if (path.basename(key) !== key || key === '..') return;
  try {
    return await fs.readFile(path.join('src/content', collection, key, 'illustration.svg'), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    throw error;
  }
}
