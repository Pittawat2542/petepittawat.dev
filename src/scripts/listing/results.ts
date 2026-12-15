import { updateCardPresentation } from '@/components/ui/cards/cardPresentation';
import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import {
  filterListing,
  formatResultCount,
  listingPolicy,
  sortListing,
  type ListingItem,
  type ListingState,
} from '@/lib/listing';
import { requiredData, requiredElement } from './dom';

// Each locale has its own card nodes. Rebuild this index only when the fragment changes.
export function readResults(root: HTMLElement, content: ParentNode) {
  const featured = requiredElement(content, '[data-featured-list]');
  const grid = requiredElement(content, '[data-grid-list]');
  const empty = requiredElement(root, '[data-listing-empty]');
  const copy = requiredElement(empty, '[data-empty-copy]');
  const yearCount = requiredElement(empty, '[data-year-count]');
  const allYears = requiredElement(empty, '[data-all-years]');
  const reset = requiredElement(empty, '[data-reset-results]');
  const count = requiredElement(root, '[data-results-count]');
  const nodes = new Map<string, HTMLElement>();
  const items = Array.from(content.querySelectorAll<HTMLElement>('[data-listing-item]'), node => {
    const meta = JSON.parse(requiredData(node, 'meta')) as ListingItem;
    if (
      !meta?.id ||
      meta.id !== node.id ||
      nodes.has(meta.id) ||
      typeof meta.title !== 'string' ||
      typeof meta.search !== 'string' ||
      !Number.isFinite(meta.date) ||
      !Array.isArray(meta.tags) ||
      !meta.tags.every(tag => typeof tag === 'string') ||
      !meta.fields ||
      typeof meta.fields !== 'object' ||
      Array.isArray(meta.fields) ||
      !Object.values(meta.fields).every(value => typeof value === 'string') ||
      (node.parentElement !== grid && node.parentElement !== featured)
    )
      throw new Error('Invalid listing card metadata');
    nodes.set(meta.id, node);
    return meta;
  });
  const { noun, minQueryLength } = listingPolicy(root.dataset['kind']);

  function showRecovery(state: ListingState) {
    const total = state.filters['year']?.length
      ? filterListing(items, { ...state, filters: { ...state.filters, year: [] } }, minQueryLength)
          .length
      : 0;
    const plural = noun === 'posts' ? 'notes' : noun;
    copy.hidden = total > 0;
    yearCount.hidden = !total;
    yearCount.textContent =
      total === 1
        ? `1 ${plural.slice(0, -1)} matches in another year.`
        : `${total} ${plural} match in other years.`;
    allYears.hidden = !total;
    const variant = total ? 'soft' : 'default';
    reset.className = buttonVariants({ variant });
    reset.dataset['variant'] = variant;
    reset.textContent = total ? 'Clear all' : 'Clear search and filters';
  }

  let order: string | undefined;
  let sorted = items;

  function render(state: ListingState) {
    // Keep hidden cards in sort order so typing never reshuffles the grid.
    const reorder = order !== state.sort;
    if (reorder) {
      sorted = sortListing(items, state.sort);
      order = state.sort;
    }
    const topicBase = filterListing(sorted, { ...state, tags: [] }, minQueryLength);
    const tags = state.tags.filter(Boolean);
    const matches = tags.length
      ? topicBase.filter(item => item.tags.some(tag => tags.includes(tag)))
      : topicBase;
    const filtered =
      state.q.trim().length >= minQueryLength ||
      tags.length ||
      Object.values(state.filters).some(values => values.length > 0);
    const showLead = !filtered && state.sort === 'newest' && matches.length > 0;
    const selected = new Set(matches.map(item => item.id));
    let reference = grid.firstElementChild;
    for (const [index, item] of sorted.entries()) {
      const node = nodes.get(item.id);
      if (!node) continue;
      const hidden = !selected.has(item.id);
      if (node.hidden !== hidden) node.hidden = hidden;
      const lead = showLead && index === 0;
      if (lead) {
        if (node.parentElement !== featured) featured.append(node);
        reference = grid.firstElementChild;
      } else if (reorder || node.parentElement === featured) {
        if (node !== reference) grid.insertBefore(node, reference);
        reference = node.nextElementSibling;
      }
      if (reorder || index === 0) updateCardPresentation(node, lead);
    }
    featured.hidden = !showLead;
    if (!matches.length) showRecovery(state);
    empty.hidden = Boolean(matches.length);

    count.textContent = formatResultCount(matches.length, root.dataset['kind']);
    return topicBase;
  }

  return { items, nodes, render };
}
