import { SEARCH_OPEN_EVENT } from '@/scripts/openSearch';
import type { mountListingDialog } from '@/components/listing/ListingDialog';

export function createDetails(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let dialog: ReturnType<typeof mountListingDialog> | undefined;
  let active: HTMLElement | null = null;
  let dismiss: (() => void) | undefined;

  for (const button of root.querySelectorAll('button[data-details-trigger]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
  }

  // Watch both the available width and the links, including changes after fonts load.
  const links = new ResizeObserver(entries => {
    const rows = new Set(
      entries.map(({ target }) => target.closest('.collection-card__resources'))
    );
    for (const row of rows) {
      if (!row) continue;
      const [first, second] = row.querySelectorAll('a');
      if (!first || !second) continue;
      const gap = parseFloat(window.getComputedStyle(row).columnGap);
      row.toggleAttribute(
        'data-pair-fits',
        first.getBoundingClientRect().width + second.getBoundingClientRect().width + gap <=
          row.getBoundingClientRect().width
      );
    }
  });
  for (const row of root.querySelectorAll('.collection-card__resources')) {
    if (row.childElementCount < 2) continue;
    links.observe(row);
    for (const link of row.querySelectorAll('a')) links.observe(link);
  }

  function close() {
    active?.setAttribute('aria-expanded', 'false');
    active?.removeAttribute('aria-controls');
    active = null;
    dismiss?.();
    dismiss = undefined;
  }

  async function open(node: HTMLElement, trigger?: HTMLButtonElement) {
    if (active || !node.querySelector('[data-details-template]')) return;
    const opener = trigger ?? node.querySelector<HTMLElement>('.media-card__details');
    if (!opener) return;
    node.querySelector('[data-details-error]')?.remove();
    active = opener;
    try {
      const { mountListingDialog } = await import('@/components/listing/ListingDialog');
      // Search or a new publication hash may have superseded this request.
      if (active !== opener) return;
      dialog ??= mountListingDialog();
      dismiss = dialog.show(node, opener, close);
      opener.setAttribute('aria-controls', 'listing-item-details');
      opener.setAttribute('aria-expanded', 'true');
    } catch (error) {
      if (active !== opener) return;
      close();
      console.error(error);
      const message = document.createElement('p');
      message.setAttribute('role', 'alert');
      message.setAttribute('data-details-error', '');
      message.textContent = 'Details could not load. Please try again.';
      node.append(message);
    }
  }

  // Native buttons provide click, Enter and Space activation. Leave links alone.
  root.addEventListener(
    'click',
    event => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLButtonElement>('button[data-details-trigger]');
      const node = trigger?.closest<HTMLElement>('[data-listing-item]');
      if (trigger && node) void open(node, trigger);
    },
    options
  );
  window.addEventListener(SEARCH_OPEN_EVENT, close, options);
  window.addEventListener('pagehide', close, options);
  function dispose() {
    close();
    dialog?.dispose();
    links.disconnect();
    controller.abort();
  }
  return { open, close, dispose };
}
