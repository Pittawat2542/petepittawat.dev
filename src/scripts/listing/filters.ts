import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import {
  ARCHIVE_DESKTOP_QUERY,
  ARCHIVE_FILTER_LABELS,
  allFieldLabel,
  allTopicsLabel,
  archiveTopics,
  canResetListing,
  filterLabel,
  isListingSort,
  listingPolicy,
  sortOptions,
  titleOrder,
  type ListingItem,
  type ListingState,
} from '@/lib/listing';
import { requiredData, requiredElement } from './dom';

function setupFilterLayout(
  root: HTMLElement,
  input: HTMLInputElement,
  toggle: HTMLElement,
  shortPlaceholder: string
) {
  const placeholder = input.placeholder;
  const placeholderObserver = new ResizeObserver(([entry]) => {
    if (!entry) return;
    const width = entry.contentRect.width;
    const short = shortPlaceholder;
    input.placeholder = [placeholder, short].find(text => text.length * 8 <= width) ?? 'Search';
  });
  placeholderObserver.observe(input);
  const topics = requiredElement(root, '[data-topics]');
  const desktop = window.matchMedia(ARCHIVE_DESKTOP_QUERY);
  const label = requiredElement(toggle, '[data-filter-label]');
  let sidebarOpen = true;
  function expand(open: boolean) {
    if (desktop.matches) sidebarOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? ARCHIVE_FILTER_LABELS.close : ARCHIVE_FILTER_LABELS.open;
  }
  function syncLayout() {
    expand(desktop.matches && sidebarOpen);
  }
  desktop.addEventListener('change', syncLayout);
  syncLayout();

  // Keep the current choice under the pointer while the other option opens to the left.
  // Freeze the order until the pointer leaves, even if the selection changes.
  for (const group of root.querySelectorAll('.archive-switch')) {
    group.addEventListener('pointerenter', () => {
      group.toggleAttribute(
        'data-reverse',
        !!group.querySelector(
          'button:first-child[aria-current="true"], button:first-child[aria-pressed="true"]'
        )
      );
    });
  }

  return {
    desktop,
    expand,
    topics,
    dispose() {
      placeholderObserver.disconnect();
      desktop.removeEventListener('change', syncLayout);
    },
  };
}

function setupArchiveSelects(
  root: HTMLElement,
  state: ListingState,
  getItems: () => ListingItem[],
  render: () => void
) {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-field]'), host => {
    const field = requiredData(host, 'field');
    let update: (() => void) | undefined;
    let loading = false;
    async function activate(event: MouseEvent | KeyboardEvent) {
      if (update || loading) return;
      if (
        event instanceof KeyboardEvent &&
        (event.ctrlKey ||
          event.metaKey ||
          (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key) && event.key.length !== 1))
      )
        return;
      event.preventDefault();
      // WebKit can leave focus on <main> after a button click. Claim it before
      // loading so we can tell if the user moves on while the module loads.
      requiredElement(host, '[role=combobox]').focus({ preventScroll: true });
      loading = true;
      host.setAttribute('aria-busy', 'true');
      const errorMessage = requiredElement(root, '[data-select-error]');
      errorMessage.hidden = true;
      try {
        const { mountArchiveSelect } = await import('./mountArchiveSelect');
        update = mountArchiveSelect(host, field, state, getItems, render, event);
      } catch (error) {
        errorMessage.hidden = false;
        console.error(error);
      } finally {
        loading = false;
        host.removeAttribute('aria-busy');
      }
    }
    host.addEventListener('click', activate);
    host.addEventListener('keydown', activate);
    return () => {
      if (update) {
        update();
        return;
      }
      const label = requiredElement(host, '.choice-value');
      const selected = state.filters[field] ?? [];
      label.textContent = selected.length
        ? selected.map(value => filterLabel(field, value)).join(', ')
        : allFieldLabel(field);
      label.dataset['placeholder'] = String(!selected.length);
    };
  });
}

export function createFilters(
  root: HTMLElement,
  state: ListingState,
  render: () => void,
  getItems: () => ListingItem[],
  kind: string
) {
  const input = requiredElement<HTMLInputElement>(root, '[data-listing-query] input');
  const topicQuery = requiredElement<HTMLInputElement>(root, '[data-topic-query] input');
  const toggle = requiredElement(root, '[data-toggle-filters]');
  const more = requiredElement(root, '[data-more-topics]');
  let expanded = false;
  const { minQueryLength, shortPlaceholder } = listingPolicy(kind);
  const {
    desktop,
    expand,
    topics,
    dispose: disposeLayout,
  } = setupFilterLayout(root, input, toggle, shortPlaceholder);
  const sortButtons = root.querySelectorAll<HTMLButtonElement>('[data-sort-by]');
  const orderButtons = root.querySelectorAll<HTMLButtonElement>('[data-order]');
  let topicBase: ListingItem[];
  const selects = setupArchiveSelects(root, state, getItems, render);
  function syncRail(items: ListingItem[]) {
    const {
      total,
      topics: matches,
      expandable,
    } = archiveTopics(items, state, minQueryLength, {
      query: topicQuery.value,
      expanded,
      base: topicBase,
    });
    const searching = !!topicQuery.value.trim();
    const rows = searching ? matches : [{ tag: '', count: total }, ...matches];
    requiredElement(root, '[data-no-topics]').hidden = rows.length > 0;
    requiredElement(root, '[data-topic-query] [data-clear-query]').hidden = !topicQuery.value;
    more.hidden = !expandable;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded
      ? ARCHIVE_FILTER_LABELS.collapseTopics
      : ARCHIVE_FILTER_LABELS.expandTopics;
    for (const [index, { tag, count }] of rows.entries()) {
      let button = topics.children[index] as HTMLButtonElement | undefined;
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = buttonVariants({ variant: 'subtle', size: 'sm' });
        button.append(document.createElement('span'), document.createElement('small'));
        topics.append(button);
      }
      button.dataset['topic'] = tag;
      button.setAttribute(
        'aria-pressed',
        String(tag ? state.tags.includes(tag) : !state.tags.length)
      );
      requiredElement(button, 'span').textContent = tag || allTopicsLabel(kind);
      requiredElement(button, 'small').textContent = String(count);
    }
    while (topics.children.length > rows.length) topics.lastElementChild?.remove();
  }
  function syncControls(base: ListingItem[]) {
    topicBase = base;
    const options = sortOptions(state.sort);
    const sortBy = options === titleOrder ? 'title' : 'date';
    for (const button of sortButtons) {
      button.setAttribute('aria-pressed', String(button.dataset['sortBy'] === sortBy));
    }
    orderButtons.forEach((button, index) => {
      const option = options[index];
      if (!option) return;
      button.dataset['order'] = option.value;
      button.textContent = option.label;
      button.setAttribute('aria-pressed', String(option.value === state.sort));
    });
    if (input.value !== state.q) input.value = state.q;
    const clearQuery = root.querySelector<HTMLElement>('[data-listing-query] [data-clear-query]');
    if (clearQuery) clearQuery.hidden = !state.q;
    const tags = state.tags.filter(Boolean);
    const active = [
      ...tags.map(value => ({ key: 'tag', value })),
      ...Object.entries(state.filters).flatMap(([key, values]) =>
        values.map(value => ({ key, value }))
      ),
    ];
    syncRail(getItems());
    requiredElement(root, '[data-clear-all]').hidden = !canResetListing(state);
    const chips = requiredElement(root, '[data-active-chips]');
    chips.hidden = !active.length;
    chips.replaceChildren(
      ...active.map(({ key, value }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = buttonVariants({ variant: 'subtle', size: 'sm' });
        button.dataset['removeKey'] = key;
        button.dataset['removeValue'] = value;
        const label = key === 'tag' ? value : filterLabel(key, value);
        const type = document.createElement('span');
        type.className = 'archive-filter-type';
        type.textContent = key === 'tag' ? 'topic' : key;
        const close = document.createElement('span');
        close.textContent = '×';
        button.append(type, label, close);
        button.setAttribute('aria-label', `Remove ${type.textContent} ${label}`);
        return button;
      })
    );
    const badge = requiredElement<HTMLElement>(root, '[data-active-count]');
    badge.hidden = !active.length;
    badge.textContent = String(active.length);
    for (const sync of selects) sync();
  }

  root.addEventListener('input', event => {
    const target = event.target as HTMLInputElement;
    if (target === topicQuery) syncRail(getItems());
    if (target === input) {
      state.q = target.value;
      render();
    }
  });
  function clearAll() {
    state.q = '';
    state.tags = [];
    state.filters = {};
    state.sort = 'newest';
    if (!desktop.matches) expand(false);
    topicQuery.value = '';
    expanded = false;
    render();
    input.focus();
  }
  root.addEventListener('click', event => {
    const target = event.target as Element;
    const button = target.closest<HTMLElement>('button');
    if (button?.dataset['sortBy']) {
      if (button.getAttribute('aria-pressed') === 'true') return;
      state.sort = button.dataset['sortBy'] === 'title' ? 'title-az' : 'newest';
      render();
      return;
    }
    if (button?.dataset['order'] && isListingSort(button.dataset['order'])) {
      state.sort = button.dataset['order'];
      render();
      return;
    }
    if (button?.matches('[data-topic]')) {
      const tag = button.dataset['topic'];
      state.tags = !tag
        ? []
        : state.tags.includes(tag)
          ? state.tags.filter(t => t !== tag)
          : [...state.tags, tag];
      const mobile = !desktop.matches;
      if (mobile) expand(false);
      render();
      if (mobile) toggle.focus();
      return;
    }
    if (button === more) {
      expanded = !expanded;
      syncRail(getItems());
      if (expanded) topics.querySelector<HTMLElement>('[data-topic]:not([data-topic=""])')?.focus();
      return;
    }
    if (button === toggle) {
      expand(toggle.getAttribute('aria-expanded') !== 'true');
      return;
    }
    if (button?.matches('[data-clear-query]')) {
      if (button.closest('[data-topic-query]')) {
        topicQuery.value = '';
        syncRail(getItems());
        topicQuery.focus();
        return;
      }
      state.q = '';
      render();
      input.focus();
      return;
    }
    if (button?.matches('[data-clear-all]')) {
      clearAll();
      return;
    }
    if (button?.dataset['removeKey']) {
      const key = button.dataset['removeKey'];
      if (key === 'tag')
        state.tags = state.tags.filter(tag => tag !== button.dataset['removeValue']);
      else {
        const remaining = state.filters[key]?.filter(
          value => value !== button.dataset['removeValue']
        );
        if (remaining?.length) state.filters[key] = remaining;
        else delete state.filters[key];
      }
      render();
      const nextChip = root.querySelector<HTMLElement>('[data-remove-key]');
      const topic = Array.from(topics.querySelectorAll('button')).find(
        option => option.dataset['topic'] === button.dataset['removeValue']
      );
      (nextChip ?? (topics.offsetWidth && topic ? topic : input)).focus();
      return;
    }
  });

  return { syncControls, clearAll, dispose: disposeLayout };
}
