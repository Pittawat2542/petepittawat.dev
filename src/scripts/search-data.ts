import type { SearchItem } from '@/components/search/types';
function validVariant(item: Partial<SearchItem> | null) {
  return (
    !!item &&
    typeof item.title === 'string' &&
    typeof item.localizedUrl === 'string' &&
    (item.description === undefined || typeof item.description === 'string') &&
    (item.tags === undefined ||
      (Array.isArray(item.tags) && item.tags.every(tag => typeof tag === 'string')))
  );
}
function validItem(item: SearchItem) {
  return (
    validVariant(item) &&
    typeof item.id === 'string' &&
    ['project', 'publication', 'talk', 'page', 'blog'].includes(item.type) &&
    ['en', 'th'].includes(item.locale) &&
    Array.isArray(item.availableLocales) &&
    item.availableLocales.every(locale => locale === 'en' || locale === 'th') &&
    (item.locales === undefined ||
      (!!item.locales &&
        typeof item.locales === 'object' &&
        Object.values(item.locales).every(validVariant)))
  );
}
let pending: Promise<SearchItem[]> | undefined;
/** One request shared by intent warming and the search dialog; failures can retry. */
export function loadSearchData() {
  pending ??= fetch('/search.json')
    .then(async response => {
      if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
      const data = (await response.json()) as { items?: SearchItem[] };
      if (!Array.isArray(data?.items) || !data.items.every(validItem))
        throw Error('Invalid search index');
      return data.items;
    })
    .catch(error => {
      pending = undefined;
      throw error;
    });
  return pending;
}
