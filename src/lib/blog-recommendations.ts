import type { BlogPost } from './content.ts';
import { getSeriesNavigation } from './series.ts';

export type SuggestedReadingMode = 'series-led' | 'topic-led';
export interface SuggestedReadingResult<TPost> {
  mode: SuggestedReadingMode;
  posts: TPost[];
  reasons: Record<string, string>;
}
type RecommendedPost = {
  id: string;
  data: {
    related?: { translationId: string; reason: string } | undefined;
    title: string;
    excerpt: string;
    tags: string[];
    pubDate: Date;
    translationId?: string | undefined;
    externalUrl?: string | undefined;
    lang?: string | undefined;
    seriesSlug?: string | undefined;
    seriesTitle?: string | undefined;
    seriesOrder?: number | undefined;
  };
};

const segmenter = new Intl.Segmenter(['th', 'en'], { granularity: 'word' });
const common = new Set(
  'about after also before being could excerpt first from have into more other post some than that their these they this those what when where which will with would your เมื่อ อย่าง ทำให้ สำหรับ สามารถ เรื่อง เกี่ยวกับ'.split(
    ' '
  )
);
function terms(text: string) {
  const words = new Set<string>();
  for (const { segment, isWordLike } of segmenter.segment(text.toLowerCase())) {
    if (
      isWordLike &&
      (segment.length >= 4 || segment === 'ai') &&
      !common.has(segment) &&
      !/^\d+$/.test(segment)
    )
      words.add(segment);
  }
  return words;
}
function features(post: RecommendedPost) {
  const { tags, title, excerpt } = post.data;
  return {
    tags: new Set(tags.filter(tag => tag.toLowerCase() !== 'general')),
    title: terms(title),
    words: terms(title + ' ' + excerpt),
  };
}
const key = (post: RecommendedPost) => post.data.translationId ?? post.id;

// Build once per locale, after translation selection. Keep document frequencies
// separate for tags and prose so a frequent framework name cannot swamp a rare topic.
export function createReadingIndex<T extends RecommendedPost>(posts: T[]) {
  const entries = posts.map(post => ({ post, ...features(post) }));
  function weights(field: 'tags' | 'words') {
    const counts = new Map<string, number>();
    for (const entry of entries)
      for (const term of entry[field]) counts.set(term, (counts.get(term) ?? 0) + 1);
    return (term: string) => Math.log(1 + entries.length / (counts.get(term) ?? 1));
  }
  const tagWeight = weights('tags'),
    wordWeight = weights('words');
  return (current: T, limit = 3): SuggestedReadingResult<T> => {
    const selected: T[] = [];
    const reasons: Record<string, string> = {};
    const seen = new Set([key(current)]);
    const source = entries.find(entry => entry.post.id === current.id) ?? features(current);
    const next = current.data.seriesSlug
      ? (getSeriesNavigation(posts as unknown as BlogPost[], current as unknown as BlogPost)
          ?.nextPost as T | undefined)
      : undefined;
    if (limit > 0 && next && !seen.has(key(next))) {
      selected.push(next);
      seen.add(key(next));
      reasons[next.id] = next.data.seriesTitle ?? '';
    }
    const related = current.data.related;
    if (related && selected.length < limit && !seen.has(related.translationId)) {
      const pick = posts.find(candidate => key(candidate) === related.translationId);
      if (pick) {
        selected.push(pick);
        seen.add(key(pick));
        reasons[pick.id] = related.reason;
      }
    }
    const ranked = entries
      .flatMap(({ post, tags, title, words }) => {
        if (
          seen.has(key(post)) ||
          post.id === current.id ||
          (post.data.externalUrl && post.data.externalUrl === current.data.externalUrl)
        )
          return [];
        const shared = [...tags]
          .filter(tag => source.tags.has(tag))
          .sort((a, b) => tagWeight(b) - tagWeight(a));
        const overlap = [...words]
          .filter(word => source.words.has(word))
          .sort((a, b) => wordWeight(b) - wordWeight(a));
        // Prose overlap boosts a match but cannot by itself justify a recommendation.
        // Recover articles filed under General when a title names a known topic.
        const namedTopic =
          [...tags].find(tag => source.title.has(tag.toLowerCase())) ??
          [...source.tags].find(tag => title.has(tag.toLowerCase()));
        const titleTerms = overlap.filter(word => title.has(word) && source.title.has(word));
        const sameTitle = current.data.title.toLowerCase() === post.data.title.toLowerCase();
        if (!shared.length && !namedTopic && titleTerms.length < 2 && !sameTitle) return [];
        const topic = shared[0] ?? namedTopic ?? titleTerms[0];
        if (!topic) return [];
        const tagScore = shared.reduce((sum, tag) => sum + tagWeight(tag), 0);
        const textScore = overlap
          .slice(0, 5)
          .reduce(
            (sum, word) =>
              sum + wordWeight(word) * (title.has(word) && source.title.has(word) ? 1 : 0.4),
            0
          );
        const score =
          (tagScore + textScore * 0.35) *
          (post.data.externalUrl ? 0.82 : 1) *
          (post.data.lang === current.data.lang ? 1 : 0.85);
        const reason = shared.length
          ? [...new Set([...shared, ...tags])].slice(0, 2).join(' · ')
          : (namedTopic ?? titleTerms.slice(0, 2).join(' · '));
        return [{ post, score, reason }];
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf() ||
          a.post.id.localeCompare(b.post.id)
      );
    // Prefer a different connection for the next slot without discarding strong matches.
    const used = new Set<string>();
    for (const diverse of [true, false]) {
      for (const { post, reason } of ranked) {
        if (selected.length >= limit) break;
        if (seen.has(key(post)) || (diverse && used.has(reason))) continue;
        selected.push(post);
        seen.add(key(post));
        used.add(reason);
        reasons[post.id] = reason;
      }
    }
    return {
      mode: next && selected[0] === next ? 'series-led' : 'topic-led',
      posts: selected,
      reasons,
    };
  };
}
export function getSuggestedReading<T extends RecommendedPost>(posts: T[], current: T, limit = 3) {
  return createReadingIndex(posts)(current, limit);
}
