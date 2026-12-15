import { BLOG_FRAGMENT_DIR } from './constants';
import { getBlogPosts } from '@/lib/content';
import { getPreferredBlogPostStates, groupBlogPostsByTranslation } from './blog-translations';
import { buildSeriesIndex } from './listing';
import type { ListingItem } from './listing';
import { slugify } from './slug';
import type { Locale } from './locale';

export async function buildBlogListing(locale: Locale) {
  const all = await getBlogPosts();
  const states = getPreferredBlogPostStates(groupBlogPostsByTranslation(all), locale).sort(
    (a, b) => +b.current.data.pubDate - +a.current.data.pubDate
  );
  const series = buildSeriesIndex(states.map(state => state.current));
  return states.map(state => {
    const post = state.current;
    const { data } = post;
    const meta: ListingItem = {
      id: `blog-${slugify(post.id)}`,
      title: data.title,
      search: [data.title, data.excerpt, ...data.tags, data.seriesTitle ?? '']
        .join(' ')
        .toLowerCase(),
      date: +data.pubDate,
      tags: data.tags,
      fields: {
        year: String(data.pubDate.getUTCFullYear()),
        series: data.seriesSlug ?? 'standalone',
      },
    };
    return {
      post,
      meta,
      series: series.get(post.id),
    };
  });
}
export function blogFragmentPath(locale: Locale) {
  return `/${BLOG_FRAGMENT_DIR}/${locale}/`;
}
