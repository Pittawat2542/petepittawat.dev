import { getCollection } from 'astro:content';
import { createReadingIndex } from './blog-recommendations';
import {
  getPreferredBlogPosts,
  getBlogPostLanguageState,
  getBlogPostRouteSlug,
  groupBlogPostsByTranslation,
  isPublished,
  type BlogTranslationLocale,
} from './blog-translations';

export async function getBlogPaths(locale: BlogTranslationLocale) {
  // Drafts need a route, but must never be suggested or offered as translations.
  const posts = await getCollection('blog');
  const groups = groupBlogPostsByTranslation(posts.filter(isPublished));
  const suggest = createReadingIndex(getPreferredBlogPosts(groups, locale));
  return posts
    .filter(post => post.data.lang === locale)
    .map(post => ({
      params: { slug: getBlogPostRouteSlug(post) },
      props: {
        post,
        languageState: getBlogPostLanguageState(post, groups),
        suggestions: suggest(post),
      },
    }));
}
