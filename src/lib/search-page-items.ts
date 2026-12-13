import type { SearchItem } from '../components/search/types.ts';
import type { SiteCopy } from '../data/site/copy.ts';

export function buildPageSearchItems(copy: SiteCopy): SearchItem[] {
  return copy.nav.links.map(({ key }) => {
    const page = copy.listingPages[key];
    return {
      id: `page:${key}`,
      type: 'page',
      locale: 'en',
      availableLocales: ['en'],
      title: page.title,
      description: page.searchDescription,
      localizedUrl: page.path,
    };
  });
}
