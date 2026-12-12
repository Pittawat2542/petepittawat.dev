import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import type { ListingItem, ListingState } from '@/lib/listing';
import { requiredData, requiredElement } from './dom';

export function createFilters(
  root: HTMLElement,
  state: ListingState,
  render: () => void,
  getItems: () => ListingItem[],
  blog: boolean
) {
  const input = requiredElement<HTMLInputElement>(root, '[data-listing-query] input');
  const panel = requiredElement(root, '[data-filter-panel]');
  let expanded = false;
  let pendingFrame = 0;
  let refresh: (() => void) | undefined;
  let loading = false;

  // Keep the archive static until the first request for interactive filters.
  async function openFilters() {
    if (loading || refresh) return;
    loading = true;
    panel.setAttribute('aria-busy', 'true');
    panel.textContent = 'Loading filters…';
    try {
      const { mountFilters } = await import('@/components/listing/ListingFilters');
      refresh = mountFilters(
        panel,
        JSON.parse(requiredData(panel, 'fields')),
        blog,
        state,
        getItems,
        render
      );
      refresh();
    } catch (error) {
      panel.textContent = 'Filters could not load. Close and reopen Filters to retry.';
      console.error(error);
    } finally {
      loading = false;
      panel.removeAttribute('aria-busy');
    }
  }

  function syncControls() {
    if (input.value !== state.q) input.value = state.q;
    const clearQuery = root.querySelector<HTMLElement>('[data-clear-query]');
    if (clearQuery) clearQuery.hidden = !state.q;
    const tags = state.tags.filter(Boolean);
    const active = [
      ...tags.map(value => ({ key: 'tag', value })),
      ...Object.entries(state.filters)
        .filter(([, v]) => v && v !== 'all')
        .map(([key, value]) => ({ key, value })),
    ];
    const summary = requiredElement<HTMLElement>(root, '[data-active-filters]');
    summary.hidden = !active.length || expanded;
    const chips = requiredElement<HTMLElement>(root, '[data-active-chips]');
    chips.replaceChildren(
      ...active.map(({ key, value }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = buttonVariants({ variant: 'outline', size: 'sm' });
        button.dataset['removeKey'] = key;
        button.dataset['removeValue'] = value;
        button.textContent = `${key === 'tag' ? '' : `${key}: `}${value} ×`;
        button.setAttribute('aria-label', `Remove ${key} ${value}`);
        return button;
      })
    );
    const badge = requiredElement<HTMLElement>(root, '[data-active-count]');
    badge.hidden = !active.length;
    badge.textContent = String(active.length);
    if (expanded) refresh?.();
  }

  function scheduleRender() {
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      render();
    });
  }

  root.addEventListener('input', event => {
    const target = event.target as HTMLInputElement;
    if (target === input) {
      state.q = target.value;
      scheduleRender();
    }
  });
  root.addEventListener('click', event => {
    const target = event.target as Element;
    const button = target.closest<HTMLElement>('button');
    if (button?.matches('[data-toggle-filters]')) {
      expanded = !expanded;
      panel.hidden = !expanded;
      if (expanded) void openFilters();
      button.setAttribute('aria-expanded', String(expanded));
      syncControls();
      return;
    }
    if (button?.matches('[data-clear-query]')) {
      state.q = '';
      render();
      input.focus();
      return;
    }
    if (button?.matches('[data-clear-all]')) {
      state.q = '';
      state.tags = [];
      state.filters = {};
      render();
      return;
    }
    if (button?.matches('[data-clear-tags]')) {
      state.tags = [];
      render();
      return;
    }
    if (button?.dataset['removeKey']) {
      const key = button.dataset['removeKey'];
      if (key === 'tag')
        state.tags = state.tags.filter(tag => tag !== button.dataset['removeValue']);
      else delete state.filters[key];
      render();
      return;
    }
  });

  window.addEventListener('pagehide', () => {
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
  });
  return { syncControls };
}
