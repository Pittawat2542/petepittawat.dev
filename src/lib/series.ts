import type { BlogPost } from '@/lib/content';

export interface SeriesPost {
  id: string;
  data: {
    seriesSlug?: string | undefined;
    seriesTitle?: string | undefined;
    seriesOrder?: number | undefined;
    seriesDescription?: string | undefined;
    pubDate: Date;
    lang?: string | undefined;
  };
}
export interface SeriesInfo<T = BlogPost> {
  slug: string;
  title: string;
  description: string;
  posts: T[];
  totalParts: number;
  updated: Date;
}
export interface SeriesNavigation<T = BlogPost> {
  current: T;
  series: SeriesInfo<T>;
  previousPost: T | undefined;
  nextPost: T | undefined;
}
export function getAllSeries<T extends SeriesPost>(posts: readonly T[]): SeriesInfo<T>[] {
  const groups = new Map<string, SeriesInfo<T>>();
  for (const post of posts) {
    const { seriesSlug: slug, seriesTitle: title, seriesDescription, pubDate, lang } = post.data;
    if (!slug || !title) continue;
    const key = (lang ?? 'en') + '/' + slug;
    const group = groups.get(key) ?? {
      slug,
      title,
      description: seriesDescription ?? '',
      posts: [] as T[],
      totalParts: 0,
      updated: pubDate,
    };
    group.posts.push(post);
    group.totalParts++;
    if (pubDate > group.updated) group.updated = pubDate;
    groups.set(key, group);
  }
  for (const { posts: group } of groups.values())
    group.sort(
      (a, b) =>
        (a.data.seriesOrder ?? Infinity) - (b.data.seriesOrder ?? Infinity) ||
        +a.data.pubDate - +b.data.pubDate ||
        a.id.localeCompare(b.id)
    );
  return [...groups.values()];
}

/**
 * Get series information for a specific series slug
 */
export function getSeriesBySlug(posts: BlogPost[], seriesSlug: string): SeriesInfo | null {
  const allSeries = getAllSeries(posts);
  return allSeries.find(s => s.slug === seriesSlug) ?? null;
}

/**
 * Get series navigation information for a specific post
 */
export function getSeriesNavigation<T extends SeriesPost>(
  posts: readonly T[],
  currentPost: T
): SeriesNavigation<T> | null {
  const { seriesSlug } = currentPost.data;

  if (!seriesSlug) {
    return null;
  }

  const series = getAllSeries(posts).find(s => s.posts.some(p => p.id === currentPost.id));
  if (!series) {
    return null;
  }

  const currentIndex = series.posts.findIndex(post => post.id === currentPost.id);
  if (currentIndex === -1) {
    return null;
  }

  const previousPost = currentIndex > 0 ? series.posts[currentIndex - 1] : undefined;
  const nextPost =
    currentIndex < series.posts.length - 1 ? series.posts[currentIndex + 1] : undefined;

  return {
    current: currentPost,
    series,
    previousPost,
    nextPost,
  };
}

/**
 * Get the current part number of a post within its series
 */
export function getPostPartNumber(posts: BlogPost[], post: BlogPost): number | null {
  const nav = getSeriesNavigation(posts, post);
  return nav ? nav.series.posts.findIndex(p => p.id === post.id) + 1 : null;
}
/**
 * Check if a post belongs to a series
 */
export function isPartOfSeries(post: BlogPost): boolean {
  return !!(post.data.seriesSlug && post.data.seriesTitle);
}

/**
 * Get series progress as a percentage (0-100)
 */
export function getSeriesProgress(series: SeriesInfo, currentPost: BlogPost): number {
  const currentIndex = series.posts.findIndex(post => post.id === currentPost.id);
  if (currentIndex === -1) return 0;

  return Math.round(((currentIndex + 1) / series.totalParts) * 100);
}
