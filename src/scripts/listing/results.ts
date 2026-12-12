import { updateCardPresentation } from '@/components/ui/cards/cardPresentation';
import { selectListing, type ListingItem, type ListingState } from '@/lib/listing';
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
  const minQueryLength = root.dataset['kind'] === 'blog' ? 1 : 2;

  function render(state: ListingState) {
    const matches = selectListing(items, state, minQueryLength);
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
      const parent = index === 0 ? featured : grid;
      const reference = previous ? previous.nextSibling : parent.firstChild;
      if (node !== reference) parent.insertBefore(node, reference);
      updateCardPresentation(node, index === 0);
      if (index > 0) previous = node;
    });
    featured.hidden = !matches.length;
    empty.hidden = Boolean(matches.length);
    const filtered =
      state.q ||
      state.tags.some(Boolean) ||
      Object.values(state.filters).some(value => value && value !== 'all');
    count.textContent = `${matches.length} of ${items.length} ${filtered ? 'matching' : 'total'} results`;
  }

  return { items, nodes, render };
}
