import { updateCardPresentation } from '@/components/ui/cards/cardPresentation';
import { listingPolicy, selectListing, type ListingItem, type ListingState } from '@/lib/listing';
import { requiredData, requiredElement } from './dom';

// Each locale has its own card nodes. Rebuild this index only when the fragment changes.
export function readResults(root: HTMLElement, content: HTMLElement) {
  const featured = requiredElement(content, '[data-featured-list]');
  const grid = requiredElement(content, '[data-grid-list]');
  const empty = requiredElement(root, '[data-listing-empty]');
  const count = requiredElement(root, '[data-results-count]');
  const nodes = new Map<string, HTMLElement>();
  const items = Array.from(content.querySelectorAll<HTMLElement>('[data-listing-item]'), node => {
    const meta = JSON.parse(requiredData(node, 'meta')) as ListingItem;
    nodes.set(meta.id, node);
    return meta;
  });
  const { noun, minQueryLength } = listingPolicy(root.dataset['kind']);

  function render(state: ListingState) {
    const matches = selectListing(items, state, minQueryLength);
    const filtered =
      state.q.trim().length >= minQueryLength ||
      state.tags.some(Boolean) ||
      Object.values(state.filters).some(values => values.length > 0);
    const showLead = !filtered && state.sort === 'newest' && matches.length > 0;
    const selected = new Set(matches.map(item => item.id));
    for (const [id, node] of nodes) {
      const hidden = !selected.has(id);
      if (node.hidden !== hidden) node.hidden = hidden;
      if (hidden && node.parentElement === featured) grid.append(node);
    }

    // Reorder only changed cards so the browser can keep the rest in place.
    let previous: HTMLElement | null = null;
    matches.forEach(({ id }, index) => {
      const node = nodes.get(id);
      if (!node) return;
      const lead = showLead && index === 0;
      const parent = lead ? featured : grid;
      const reference = previous ? previous.nextSibling : parent.firstChild;
      if (node !== reference) parent.insertBefore(node, reference);
      updateCardPresentation(node, lead);
      if (!lead) previous = node;
    });
    featured.hidden = !showLead;
    empty.hidden = Boolean(matches.length);

    count.textContent = matches.length + ' ' + (matches.length === 1 ? noun.slice(0, -1) : noun);
  }

  return { items, nodes, render };
}
