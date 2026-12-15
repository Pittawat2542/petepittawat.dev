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
export interface SeriesInfo<T = SeriesPost> {
  slug: string;
  title: string;
  description: string;
  posts: T[];
  totalParts: number;
  updated: Date;
}
export interface SeriesNavigation<T = SeriesPost> {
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
