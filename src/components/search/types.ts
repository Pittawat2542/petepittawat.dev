import type { ComponentType } from 'react';
import { Home } from 'lucide-react';
import { contentIcons } from '@/lib/content-icons';

import {
  searchTypes,
  type SearchItem,
  type SearchItemType,
  type SearchItemLocale,
} from '@/lib/search-contract';
export * from '@/lib/search-contract';
export type AugmentedSearchItem = SearchItem & {
  __titlePositions?: number[] | undefined;
  isFallback?: boolean | undefined;
  matchedLocale?: SearchItemLocale | undefined;
};

export type SearchTypeMeta = {
  key: SearchItemType;
  label: string;
  Icon: ComponentType<{ size?: number }>;
};

const labels: Record<SearchItemType, string> = {
  blog: 'Blog',
  project: 'Projects',
  publication: 'Publications',
  talk: 'Talks',
  page: 'Pages',
};
export const SEARCH_TYPE_META: SearchTypeMeta[] = searchTypes.map(key => ({
  key,
  label: labels[key],
  Icon: key === 'page' ? Home : contentIcons[key],
}));
export const SEARCH_TYPE_META_MAP = Object.fromEntries(
  SEARCH_TYPE_META.map(meta => [meta.key, meta])
) as Record<SearchItemType, SearchTypeMeta>;
