export const SEARCH_OPEN_EVENT = 'site:open-search';

// Capture the trigger before the outgoing dialog releases its focus trap.
let pendingReturnTarget: HTMLElement | null = null;

export function setSearchReturnTarget(target: HTMLElement | null) {
  pendingReturnTarget = target;
}

export function consumeSearchReturnTarget(): HTMLElement | null {
  const target = pendingReturnTarget;
  pendingReturnTarget = null;
  return target;
}

export function openSearch(trigger: HTMLElement | null = null) {
  setSearchReturnTarget(
    document.querySelector<HTMLElement>('[data-details-trigger][aria-expanded="true"]') ?? trigger
  );
  // Preserve clicks made before the Astro search island has hydrated.
  document.documentElement.dataset['searchRequested'] = 'true';
  window.dispatchEvent(new Event(SEARCH_OPEN_EVENT));
}
