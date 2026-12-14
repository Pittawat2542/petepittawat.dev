import { readArticle } from '../../../../scripts/frontmatter.ts';
const sources = import.meta.glob<string>(
  '../../../../src/content/blog/{en,th}/{the-common-language-of-knowledge,agentic-workflows,ai-collaborator,the-silicon-mind}.mdx',
  { eager: true, query: '?raw', import: 'default' }
);

export function blogSamples(includeRelated = false) {
  return Object.entries(sources)
    .filter(
      ([path]) =>
        includeRelated || /\/(the-common-language-of-knowledge|agentic-workflows)\.mdx$/.test(path)
    )
    .map(([, source]) => {
      const { data, body } = readArticle(source);
      const tags = data['tags'];
      if (!Array.isArray(tags) || !tags.every(tag => typeof tag === 'string'))
        throw Error('Missing sample tags');
      const related = data['related'] as { translationId: string; reason: string } | undefined;
      function required(key: string): string {
        const value = data[key];
        if (typeof value !== 'string' || !value) throw Error('Missing sample field ' + key);
        return value;
      }
      return {
        id: required('slug'),
        collection: 'blog' as const,
        body,
        data: {
          slug: required('slug'),
          title: required('title'),
          lead: typeof data['lead'] === 'string' ? data['lead'] : undefined,
          tags,
          related,
          excerpt: required('excerpt'),
          translationId: required('translationId'),
          routeSlug: required('routeSlug'),
          pubDate: required('pubDate'),
          lang: required('lang'),
          externalUrl: typeof data['externalUrl'] === 'string' ? data['externalUrl'] : undefined,
        },
      };
    });
}
