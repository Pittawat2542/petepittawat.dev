import { badgeVariants } from '@/components/ui/core/badgeVariants';
import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import {
  listingOptions,
  listingTagCounts,
  type ListingItem,
  type ListingState,
} from '@/lib/listing';
import { requiredData, requiredElement } from './dom';
import { createMenus } from './menus';

export function createFilters(root: HTMLElement, state: ListingState, render: () => void) {
  const input = requiredElement<HTMLInputElement>(root, '[data-listing-query] input');
  let tagQuery = '';
  let expanded = false;
  let pendingFrame = 0;
  const { closeMenus } = createMenus(root, (key, value) => {
    if (key === 'sort') state.sort = value;
    else state.filters[key] = value;
    render();
  });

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
    const tagLabel = requiredElement<HTMLElement>(root, '[data-tag-label]');
    tagLabel.textContent = tags.join(', ') || 'Search tags';
    for (const select of root.querySelectorAll<HTMLElement>('[data-select]')) {
      const key = requiredData(select, 'select');
      const currentFilter = state.filters[key] ?? '';
      const value = key === 'sort' ? state.sort : currentFilter.length ? currentFilter : 'all';
      const options = Array.from(select.querySelectorAll<HTMLElement>('[data-value]'));
      for (const option of options)
        option.setAttribute('aria-selected', String(option.dataset['value'] === value));
      requiredElement<HTMLElement>(select, '[data-select-label]').textContent =
        (options.find(option => option.dataset['value'] === value) ?? options[0])?.textContent ??
        '';
    }
    for (const button of root.querySelectorAll<HTMLElement>('[data-tag]')) {
      button.setAttribute('aria-checked', String(tags.includes(requiredData(button, 'tag'))));
      button.hidden = !requiredData(button, 'tag').toLowerCase().includes(tagQuery.toLowerCase());
    }
    requiredElement<HTMLElement>(root, '[data-no-tags]').hidden = Boolean(
      root.querySelector('[data-tag]:not([hidden])')
    );
  }

  function rebuildOptions(items: ListingItem[]) {
    const keys = Array.from(root.querySelectorAll<HTMLElement>('[data-select]'))
      .map(select => requiredData(select, 'select'))
      .filter(key => key !== 'sort');
    for (const [key, values] of Object.entries(listingOptions(items, keys))) {
      const menu = requiredElement<HTMLElement>(root, `[data-filter-key="${key}"]`);
      const first = menu.firstElementChild?.cloneNode(true);
      if (!first) continue;
      menu.replaceChildren(
        first,
        ...values.map(value => {
          const button = document.createElement('button');
          button.type = 'button';
          button.role = 'option';
          button.tabIndex = -1;
          button.dataset['value'] = value;
          button.className = 'static-listing-option';
          button.textContent = value;
          return button;
        })
      );
    }
    const counts = listingTagCounts(items);
    const holder = requiredElement<HTMLElement>(root, '[data-tag-options]');
    holder.replaceChildren(
      ...Object.keys(counts)
        .sort((a, b) => a.localeCompare(b))
        .map(tag => {
          const button = document.createElement('button');
          button.type = 'button';
          button.role = 'menuitemcheckbox';
          button.tabIndex = -1;
          button.dataset['tag'] = tag;
          button.className = 'editorial-tag-menu__item static-listing-option';
          const label = document.createElement('span');
          label.className = 'editorial-tag-menu__item-label';
          label.textContent = tag;
          const count = document.createElement('span');
          count.className = badgeVariants({ className: 'tabular-nums' });
          count.textContent = String(counts[tag]);
          button.append(label, count);
          return button;
        })
    );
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
    if (target.matches('[data-tag-query]')) {
      tagQuery = target.value;
      syncControls();
    }
  });
  root.addEventListener('click', event => {
    const target = event.target as Element;
    const button = target.closest<HTMLElement>('button');
    if (button?.matches('[data-toggle-filters]')) {
      expanded = !expanded;
      requiredElement<HTMLElement>(root, '[data-filter-panel]').hidden = !expanded;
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
    if (button?.dataset['tag']) {
      const tag = button.dataset['tag'];
      state.tags = state.tags.includes(tag)
        ? state.tags.filter(t => t !== tag)
        : [...state.tags.filter(Boolean), tag];
      render();
      return;
    }
  });

  window.addEventListener('pagehide', () => {
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
  });
  return { syncControls, rebuildOptions, closeMenus };
}
