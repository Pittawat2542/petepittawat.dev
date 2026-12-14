import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));

export function runtimeFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    // Content illustrations and generated artwork have their own fixed canvas scale.
    if (entry.isDirectory()) {
      return ['src/content', 'src/assets'].includes(relative(root, path)) ? [] : runtimeFiles(path);
    }
    return /\.(astro|css|tsx)$/.test(entry.name) ? [path] : [];
  });
}
