import { getBlogPosts } from './content';
import { createReadingIndex } from './blog-recommendations';
import {
  getPreferredBlogPosts,
  getBlogPostLanguageState,
  getBlogPostRouteSlug,
  getBlogPostsForLocale,
  groupBlogPostsByTranslation,
  type BlogTranslationLocale,
} from './blog-translations';

export async function getBlogPaths(locale: BlogTranslationLocale) {
  const groups = groupBlogPostsByTranslation(await getBlogPosts());
  const suggest = createReadingIndex(getPreferredBlogPosts(groups, locale));
  return getBlogPostsForLocale(groups, locale).map(post => ({
    params: { slug: getBlogPostRouteSlug(post) },
    props: {
      post,
      languageState: getBlogPostLanguageState(post, groups),
      suggestions: suggest(post),
    },
  }));
}
