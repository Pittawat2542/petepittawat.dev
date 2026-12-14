import { measureResources } from '@/components/ui/cards/measureResources';
import { SEARCH_OPEN_EVENT } from '@/scripts/openSearch';
import type { mountListingDialog } from '@/components/listing/ListingDialog';

async function loadDetails(template: HTMLTemplateElement) {
  const src = template.dataset['detailsSrc'];
  // Development builds and previously opened cards already have their markup.
  if (!src || template.content.hasChildNodes()) return;
  const response = await fetch(src, { mode: 'same-origin' });
  if (!response.ok) throw new Error('Details unavailable');
  const body: unknown = await response.json();
  if (typeof body !== 'string') throw new Error('Invalid details');
  template.innerHTML = body;
}

function prepareDetails(template: HTMLTemplateElement) {
  return Promise.all([import('@/components/listing/ListingDialog'), loadDetails(template)]);
}

// On touch screens, wait for scrolling to settle before preparing the two
// cards nearest the middle of the viewport. Never warm a hidden prerender.
function warmVisibleCards(root: HTMLElement, warm: (card: Element) => void, signal: AbortSignal) {
  if (
    !window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
    !('IntersectionObserver' in window)
  )
    return;

  const visible = new Set<Element>();
  let timer: number | undefined;
  function schedule() {
    window.clearTimeout(timer);
    if (document.hidden || document.readyState !== 'complete' || !visible.size) return;
    timer = window.setTimeout(() => {
      const candidates = Array.from(visible, card => {
        const { top, bottom } = card.getBoundingClientRect();
        return { card, distance: Math.abs(top + bottom - window.innerHeight) };
      });
      candidates.sort((a, b) => a.distance - b.distance);
      for (const { card } of candidates.slice(0, 2)) warm(card);
    }, 150);
  }

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.2) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    },
    { threshold: 0.2 }
  );
  for (const card of root.querySelectorAll('.collection-card')) observer.observe(card);
  window.addEventListener('load', schedule, { signal, once: true });
  window.addEventListener('scroll', schedule, { signal, passive: true });
  document.addEventListener('visibilitychange', schedule, { signal });
  signal.addEventListener('abort', () => {
    window.clearTimeout(timer);
    observer.disconnect();
  });
}

export function createDetails(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let dialog: ReturnType<typeof mountListingDialog> | undefined;
  let active: HTMLElement | null = null;
  let pending: HTMLButtonElement | undefined;
  let dismiss: (() => void) | undefined;

  for (const button of root.querySelectorAll('button[data-details-trigger]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
  }

  // A click can arrive while the hover request is still in flight. Share it,
  // and discard failed attempts so a later click can retry.
  const prepared = new WeakMap<HTMLTemplateElement, ReturnType<typeof prepareDetails>>();
  function prepare(template: HTMLTemplateElement) {
    let request = prepared.get(template);
    if (!request) {
      request = prepareDetails(template);
      prepared.set(template, request);
      void request.catch(() => prepared.delete(template));
    }
    return request;
  }

  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  let candidate: Element | null = null;
  let timer: number | undefined;
  function cancelHover() {
    window.clearTimeout(timer);
    candidate = null;
  }
  function warm(card: Element) {
    if (active || connection?.saveData || connection?.effectiveType?.includes('2g')) return;
    const template = card.querySelector<HTMLTemplateElement>('[data-details-template]');
    if (template) void prepare(template);
  }

  warmVisibleCards(root, warm, controller.signal);
  // A quick tap can beat the viewport timer. Start on contact with the
  // explicit button, leaving swipes across the rest of the card alone.
  root.addEventListener(
    'pointerdown',
    event => {
      if (event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element))
        return;
      const card = event.target.closest('[data-details-trigger]')?.closest('.collection-card');
      if (card) warm(card);
    },
    { ...options, passive: true }
  );

  // Require actual pointer movement so a stationary cursor over a scrolling
  // archive doesn't download every card. Moving between children keeps the timer.
  root.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType === 'touch' || event.buttons || !(event.target instanceof Element))
        return;
      const card = event.target.closest('a, button:not([data-details-trigger])')
        ? null
        : event.target.closest('.collection-card');
      if (card === candidate) return;
      cancelHover();
      if (!card) return;
      candidate = card;
      timer = window.setTimeout(warm, 90, card);
    },
    options
  );
  root.addEventListener(
    'pointerout',
    event => {
      if (!(event.relatedTarget instanceof Node) || !candidate?.contains(event.relatedTarget))
        cancelHover();
    },
    options
  );
  window.addEventListener('scroll', cancelHover, { ...options, passive: true });
  root.addEventListener(
    'focusin',
    event => {
      if (
        !(event.target instanceof Element) ||
        !event.target.matches('[data-details-trigger]:focus-visible')
      )
        return;
      const card = event.target.closest('.collection-card');
      if (card) warm(card);
    },
    options
  );

  function setPending(next?: HTMLButtonElement) {
    if (pending) {
      pending.removeAttribute('aria-busy');
      const label = pending.querySelector('[data-details-label]');
      if (label) label.textContent = 'View details';
    }
    pending = next;
    if (pending) {
      pending.setAttribute('aria-busy', 'true');
      const label = pending.querySelector('[data-details-label]');
      if (label) label.textContent = 'Loading…';
    }
  }

  const stopMeasuring = measureResources(root);
  function close() {
    cancelHover();
    setPending();
    active?.setAttribute('aria-expanded', 'false');
    active?.removeAttribute('aria-controls');
    active = null;
    dismiss?.();
    dismiss = undefined;
  }

  async function open(node: HTMLElement) {
    cancelHover();
    const template = node.querySelector<HTMLTemplateElement>('[data-details-template]');
    if (active || !template) return;
    const opener = node.querySelector<HTMLButtonElement>('button[data-details-trigger]');
    if (!opener || pending === opener) return;
    setPending(opener);
    node.querySelector('[data-details-error]')?.remove();
    try {
      const [{ mountListingDialog }] = await prepare(template);
      // Search or a new publication hash may have superseded this request.
      if (pending !== opener) return;
      setPending();
      active = opener;
      dialog ??= mountListingDialog();
      dismiss = dialog.show(node, opener, close);
      opener.setAttribute('aria-controls', 'listing-item-details');
      opener.setAttribute('aria-expanded', 'true');
    } catch (error) {
      if (pending !== opener && active !== opener) return;
      close();
      console.error(error);
      const message = document.createElement('p');
      message.setAttribute('role', 'alert');
      message.setAttribute('data-details-error', '');
      message.textContent = 'Details could not load. Please try again.';
      node.append(message);
    }
  }

  root.addEventListener(
    'click',
    event => {
      const target = event.target;
      if (event.defaultPrevented || !(target instanceof Element)) return;
      const card = target.closest('.collection-card');
      if (!card || target.closest('a, button:not([data-details-trigger])')) return;

      // Allow selecting card text without opening the dialog.
      const selection = window.getSelection();
      if (
        !selection?.isCollapsed &&
        selection?.containsNode(card, true) &&
        !target.closest('[data-details-trigger]')
      )
        return;

      const node = card.closest<HTMLElement>('[data-listing-item]');
      if (node) void open(node);
    },
    options
  );
  window.addEventListener(SEARCH_OPEN_EVENT, close, options);
  window.addEventListener('pagehide', close, options);
  function dispose() {
    close();
    dialog?.dispose();
    stopMeasuring();
    controller.abort();
  }
  return { open, close, dispose };
}
