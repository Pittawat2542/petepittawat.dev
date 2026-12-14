import {
  splitFrontmatter,
  readFrontmatterScalar,
} from '../../../../scripts/translate-blog-post-lib.mjs';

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
      const { frontmatter, body }: { frontmatter: string; body: string } = splitFrontmatter(source);
      function required(key: string): string {
        const value = readFrontmatterScalar(frontmatter, key);
        if (!value) throw new Error('Missing blog sample field ' + key);
        return value;
      }
      return {
        id: required('slug'),
        collection: 'blog' as const,
        body,
        data: {
          slug: required('slug'),
          title: required('title'),
          lead: readFrontmatterScalar(frontmatter, 'lead'),
          tags: required('tags')
            .slice(1, -1)
            .split(',')
            .map(tag => tag.trim().replace(/['"]/g, '')),
          related: readFrontmatterScalar(frontmatter, '  reason')
            ? { translationId: required('  translationId'), reason: required('  reason') }
            : undefined,
          excerpt: required('excerpt'),
          translationId: required('translationId'),
          routeSlug: required('routeSlug'),
          pubDate: required('pubDate'),
          lang: required('lang'),
          externalUrl: readFrontmatterScalar(frontmatter, 'externalUrl'),
        },
      };
    });
}
