import { SEARCH_OPEN_EVENT } from '@/scripts/openSearch';
import { requiredElement } from './dom';

export function createDetails(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const dialog = requiredElement<HTMLDialogElement>(root, '[data-listing-dialog]');
  const content = requiredElement(dialog, '[data-dialog-content]');
  let active: HTMLElement | null = null;
  let opener: HTMLElement | null = null;
  let previousOverflow = '';

  for (const button of root.querySelectorAll('button[data-details-trigger]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', dialog.id);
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

  function open(node: HTMLElement, trigger?: HTMLButtonElement) {
    const template = node.querySelector<HTMLTemplateElement>('[data-details-template]');
    if (!template || dialog.open) return;
    active = node;
    opener =
      trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    content.replaceChildren(template.content.cloneNode(true));
    const title = content.querySelector('h3');
    if (title) {
      title.id = `${dialog.id}-title`;
      dialog.setAttribute('aria-labelledby', title.id);
    }
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    node.querySelectorAll('button[data-details-trigger]').forEach(button => {
      button.setAttribute('aria-expanded', 'true');
    });
    dialog.inert = false;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-close-details]')?.focus();
  }

  function restore() {
    // A queued close event must not clear a newly opened deep-linked item.
    if (!active || dialog.open) return;
    document.documentElement.style.overflow = previousOverflow;
    active.querySelectorAll('button[data-details-trigger]').forEach(button => {
      button.setAttribute('aria-expanded', 'false');
    });
    active = null;
    opener?.focus();
    opener = null;
    // Restore focus immediately. Keep the outgoing panel painted until its CSS exit ends.
    dialog.inert = true;
    const outgoing = content.firstChild;
    void Promise.allSettled(dialog.getAnimations().map(animation => animation.finished)).then(
      () => {
        if (!dialog.open && content.firstChild === outgoing) content.replaceChildren();
      }
    );
    dialog.removeAttribute('aria-labelledby');
  }

  function close() {
    if (dialog.open) dialog.close();
    restore();
  }

  // Native buttons provide click, Enter and Space activation. Leave links alone.
  root.addEventListener(
    'click',
    event => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLButtonElement>('button[data-details-trigger]');
      const node = trigger?.closest<HTMLElement>('[data-listing-item]');
      if (trigger && node) open(node, trigger);
    },
    options
  );
  dialog.addEventListener('close', restore, options);
  dialog.addEventListener(
    'click',
    event => {
      if (
        event.target === dialog ||
        (event.target instanceof Element && event.target.closest('[data-close-details]'))
      )
        close();
    },
    options
  );
  window.addEventListener(SEARCH_OPEN_EVENT, close, options);
  window.addEventListener('pagehide', close, options);
  function dispose() {
    close();
    links.disconnect();
    controller.abort();
  }
  return { open, close, dispose };
}
