import { listingHashTarget, listingUrl, readListingState } from '@/lib/listing';
import {
  getStoredBlogLocalePreference,
  resolveBlogLocalePreference,
} from '@/lib/blog-locale-preference';
import { createDetails } from './listing/details';
import { requiredData, requiredElement } from './listing/dom';
import { createFilters } from './listing/filters';
import { createLocaleController } from './listing/locale';
import { readResults } from './listing/results';

function parseInitialTags(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((tag): tag is string => typeof tag === 'string')
      : [];
  } catch {
    return [];
  }
}

function initListing(root: HTMLElement) {
  if (root.dataset['initialized']) return;
  root.dataset['initialized'] = 'true';
  const blog = root.dataset['kind'] === 'blog';
  const initialTags = parseInitialTags(root.dataset['initialTags']);
  const content = requiredElement(root, '[data-listing-content]');
  const toolbar = requiredElement(root, '[data-listing-toolbar]');

  function readLocation() {
    const url = new URL(window.location.href);
    const current = readListingState(url, initialTags);
    if (blog)
      current.locale = resolveBlogLocalePreference({
        searchParams: url.searchParams,
        storedLocale: getStoredBlogLocalePreference(),
      });
    return current;
  }

  const state = readLocation();
  let results = readResults(root, content);
  const filters = createFilters(
    toolbar,
    state,
    render,
    () => results.items,
    requiredData(root, 'kind')
  );
  requiredElement(root, '[data-reset-results]').addEventListener('click', filters.clearAll);
  requiredElement(root, '[data-all-years]').addEventListener('click', () => {
    delete state.filters['year'];
    render();
    requiredElement(toolbar, '[data-listing-query] input').focus();
  });
  const details = blog ? undefined : createDetails(root);
  const language = blog
    ? createLocaleController(root, content, state, nextResults => {
        if (nextResults) results = nextResults;
        if (render() && nextResults) revealHash();
      })
    : undefined;

  function render(writeUrl = true) {
    const current = new URL(window.location.href);
    const next = listingUrl(current, state, blog, initialTags);
    if (next.pathname !== current.pathname) {
      // Load the matching blog heading, metadata and accessible description together.
      // Replace stale incoming links, but let users go Back after editing a topic.
      if (writeUrl) window.location.assign(next);
      else window.location.replace(next);
      return false;
    }
    const topicBase = results.render(state);
    filters.syncControls(topicBase);
    if (writeUrl) window.history.replaceState(window.history.state, '', next);
    return true;
  }

  function revealHash() {
    let id: string;
    try {
      id = listingHashTarget(decodeURIComponent(window.location.hash.slice(1)));
    } catch {
      return;
    }
    const node = results.nodes.get(id);
    if (!node) return;
    details?.close();
    if (node.hidden) {
      state.q = '';
      state.tags = [];
      state.filters = {};
      if (!render(false)) return;
      const url = listingUrl(new URL(window.location.href), state, blog, initialTags);
      window.history.replaceState(window.history.state, '', url);
    }
    node.scrollIntoView({
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
    if (root.dataset['kind'] === 'publications') void details?.open(node);
  }

  function restore() {
    if (!render(false)) return;
    void language?.restore();
    revealHash();
  }

  window.addEventListener('popstate', () => {
    Object.assign(state, readLocation());
    restore();
  });
  window.addEventListener('pageshow', event => {
    // A cached topic page can retain the tag edit that caused navigation away.
    if (event.persisted && initialTags.length) {
      Object.assign(state, readLocation());
      restore();
    }
  });
  window.addEventListener('hashchange', revealHash);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      details?.dispose();
      filters.dispose();
    }
  });
  restore();
}

for (const root of document.querySelectorAll<HTMLElement>('[data-static-listing]'))
  initListing(root);
