const illustrations = import.meta.glob<string>('/src/content/blog/*/illustration.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
export function blogIllustration(key: string) {
  return illustrations[`/src/content/blog/${key}/illustration.svg`];
}
