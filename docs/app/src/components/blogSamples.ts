import {
  splitFrontmatter,
  readFrontmatterScalar,
} from '../../../../scripts/translate-blog-post-lib.mjs';

const sources = import.meta.glob<string>(
  '../../../../src/content/blog/{en,th}/{the-common-language-of-knowledge,agentic-workflows}.mdx',
  { eager: true, query: '?raw', import: 'default' }
);

export function blogSamples() {
  return Object.values(sources).map(source => {
    const { frontmatter, body } = splitFrontmatter(source);
    function required(key: string) {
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
