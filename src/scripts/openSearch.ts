export const SEARCH_OPEN_EVENT = 'site:open-search';

// Capture the trigger before the outgoing dialog releases its focus trap.
export let searchReturnTarget: HTMLElement | null = null;

export function openSearch() {
  searchReturnTarget = document.querySelector('[data-details-trigger][aria-expanded="true"]');
  // Preserve clicks made before the Astro search island has hydrated.
  document.documentElement.dataset['searchRequested'] = 'true';
  window.dispatchEvent(new Event(SEARCH_OPEN_EVENT));
}
