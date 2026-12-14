export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function slugifyTag(s: string): string {
  return slugify(s);
}

export function createTagSlugMap(tags: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const t of tags) {
    const slug = slugifyTag(t);
    if (!slug || (Object.hasOwn(map, slug) && map[slug] !== t))
      throw Error('Empty or ambiguous tag route: ' + t);
    map[slug] = t;
  }
  return map;
}
