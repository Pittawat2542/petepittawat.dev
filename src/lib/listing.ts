import { createSearch } from './search-match.ts';
import { getAllSeries, type SeriesPost } from './series.ts';
/** Compact, framework-independent metadata for static listing interactions. */
export interface ListingItem {
  id: string;
  title: string;
  search: string;
  date: number;
  tags: readonly string[];
  fields: Record<string, string>;
}
export interface ListingState {
  q: string;
  sort: string;
  tags: string[];
  filters: Record<string, string[]>;
  locale: 'en' | 'th';
}
export function listingPolicy(kind = 'results') {
  const noun = kind === 'blog' ? 'posts' : kind;
  return { noun, minQueryLength: kind === 'blog' ? 1 : 2, shortPlaceholder: 'Search ' + noun };
}
export function canResetListing(state: ListingState) {
  return (
    state.sort !== 'newest' ||
    !!state.q ||
    state.tags.some(Boolean) ||
    Object.values(state.filters).some(values => values.length > 0)
  );
}
const filterFields = ['year', 'series', 'type', 'mode', 'venue', 'audience'] as const;

export function allowsMultiple(field: string) {
  return field === 'year' || field === 'type' || field === 'audience';
}

export function filterLabel(field: string, value: string) {
  if (field === 'type' || field === 'audience') {
    return value.replace(/(^|\s)[a-z]/g, letter => letter.toUpperCase());
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function readFilters(params: URLSearchParams): ListingState['filters'] {
  const filters: ListingState['filters'] = {};
  for (const field of filterFields) {
    const values = [...new Set(params.getAll(field).filter(value => value && value !== 'all'))];
    if (values.length) filters[field] = allowsMultiple(field) ? values : values.slice(0, 1);
  }
  // Older talk links encoded the venue in mode and used Online as an audience.
  const venue = /^on-site:\s*(.+)$/i.exec(filters['mode']?.[0] ?? '')?.[1];
  if (venue) {
    filters['mode'] = ['on-site'];
    filters['venue'] ??= [venue];
  }
  if (filters['audience']?.includes('Online')) {
    filters['audience'] = [
      ...new Set(
        filters['audience'].map(value => (value === 'Online' ? 'SiData+ Journal Club' : value))
      ),
    ];
  }
  return filters;
}

export function readListingState(url: URL, initialTags: readonly string[] = []): ListingState {
  const p = url.searchParams;
  return {
    q: p.get('q') ?? '',
    sort: ['oldest', 'title-az', 'title-za'].includes(p.get('sort') ?? '')
      ? (p.get('sort') ?? 'newest')
      : 'newest',
    tags: p.has('tag') ? p.getAll('tag') : [...initialTags],
    filters: readFilters(p),
    locale: p.get('lang') === 'th' ? 'th' : 'en',
  };
}
export function listingUrl(
  url: URL,
  state: ListingState,
  blog: boolean,
  initialTags: readonly string[] = []
) {
  const next = new URL(url);
  const p = next.searchParams;
  for (const key of ['q', 'sort', 'tag', ...filterFields]) p.delete(key);
  if (state.q.trim()) p.set('q', state.q.trim());
  if (state.sort !== 'newest') p.set('sort', state.sort);
  const tags = new Set(state.tags.filter(Boolean));
  // A topic page's title and introduction describe exactly its original selection.
  if (
    blog &&
    initialTags.length &&
    (tags.size !== initialTags.length || initialTags.some(tag => !tags.has(tag)))
  ) {
    next.pathname = '/blog/';
  }
  for (const tag of [...tags].sort()) p.append('tag', tag);
  for (const [key, values] of Object.entries(state.filters))
    for (const value of values) p.append(key, value);
  if (blog) p.set('lang', state.locale);
  return next;
}
export function filterListing(
  items: readonly ListingItem[],
  state: ListingState,
  minQueryLength = 1
) {
  const query = state.q.trim();
  const match = query.length >= minQueryLength ? createSearch(query).match : null;
  const tags = state.tags.filter(Boolean);
  const filters = Object.entries(state.filters);
  return items.filter(
    item =>
      (!match ||
        match({
          title: item.title,
          description: item.search,
          tags: item.tags,
          extra: item.fields,
        })) &&
      (!tags.length || item.tags.some(tag => tags.includes(tag))) &&
      filters.every(([key, values]) => !values.length || values.includes(item.fields[key] ?? ''))
  );
}
export function selectListing(
  items: readonly ListingItem[],
  state: ListingState,
  minQueryLength = 1
) {
  return sortListing(filterListing(items, state, minQueryLength), state.sort);
}

export function sortListing(items: readonly ListingItem[], sort: string) {
  return [...items].sort((a, b) => {
    if (sort === 'title-az') return a.title.localeCompare(b.title);
    if (sort === 'title-za') return b.title.localeCompare(a.title);
    return (
      (sort === 'oldest' ? a.date - b.date : b.date - a.date) || a.title.localeCompare(b.title)
    );
  });
}
// Keep the shortcuts in place while counts follow the query and field selection.
export function archiveTopics(
  items: readonly ListingItem[],
  state: ListingState,
  minQueryLength: number,
  query = '',
  expanded = false,
  base = filterListing(items, { ...state, tags: [] }, minQueryLength)
) {
  const counts = listingTagCounts(base);
  const all = Object.entries(listingTagCounts(items))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
  const term = query.trim();
  const { matchTag } = createSearch(term);
  const popular = new Set([...all.slice(0, 7), ...state.tags]);
  const visible =
    term || expanded
      ? all.filter(tag => !term || matchTag(tag)).sort((a, b) => a.localeCompare(b))
      : [...popular];
  return {
    total: base.length,
    expandable: !term && all.some(tag => !popular.has(tag)),
    topics: visible.map(tag => ({ tag, count: counts[tag] ?? 0 })),
  };
}

export const dateOrder = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
] as const;
export const titleOrder = [
  { value: 'title-az', label: 'A–Z' },
  { value: 'title-za', label: 'Z–A' },
] as const;
export function sortOptions(sort: string) {
  return sort.startsWith('title-') ? titleOrder : dateOrder;
}
export function listingOptions(items: readonly ListingItem[], fields: readonly string[]) {
  return Object.fromEntries(
    fields.map(key => [
      key,
      [
        ...new Set(
          items.map(item => item.fields[key]).filter((value): value is string => Boolean(value))
        ),
      ].sort((a, b) => (key === 'year' ? Number(b) - Number(a) : a.localeCompare(b))),
    ])
  );
}
export function listingTagCounts(items: readonly ListingItem[]) {
  const counts: Record<string, number> = {};
  for (const item of items)
    for (const tag of new Set(item.tags)) counts[tag] = (counts[tag] ?? 0) + 1;
  return counts;
}
export interface SeriesInfo {
  isPartOfSeries: boolean;
  partNumber: number;
  totalParts: number;
  seriesTitle?: string | undefined;
}
export function buildSeriesIndex<T extends SeriesPost>(posts: readonly T[]) {
  const result = new Map<string, SeriesInfo>();
  for (const group of getAllSeries(posts))
    group.posts.forEach((post, index) =>
      result.set(post.id, {
        isPartOfSeries: true,
        partNumber: index + 1,
        totalParts: group.totalParts,
        seriesTitle: group.title,
      })
    );
  return result;
}
/** Accept older search links while keeping the listing's established item IDs. */
export function listingHashTarget(id: string) {
  return id.startsWith('pub-') ? `publication-${id.slice(4)}` : id;
}
