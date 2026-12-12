import { SEARCH_OPEN_EVENT } from '@/scripts/openSearch';
import { requiredData, requiredElement } from './dom';

export function createMenus(root: HTMLElement, select: (key: string, value: string) => void) {
  const menus = () => Array.from(root.querySelectorAll<HTMLElement>('[data-menu]'));
  const closeMenus = () => {
    menus().forEach(menu => {
      if (menu.matches(':popover-open')) menu.hidePopover();
    });
  };
  function positionMenu(menu: HTMLElement, trigger: HTMLElement) {
    const rect = trigger.getBoundingClientRect();
    menu.style.width = `${Math.min(Math.max(rect.width, 224), window.innerWidth - 24)}px`;
    menu.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - menu.offsetWidth - 12))}px`;
    menu.style.top = `${Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - menu.offsetHeight - 12))}px`;
  }
  // Native popovers supply light dismissal; keyboard focus is managed below.
  for (const menu of menus())
    menu.addEventListener('toggle', () => {
      const open = menu.matches(':popover-open');
      const trigger = root.querySelector<HTMLElement>(`[data-menu-trigger="${menu.id}"]`);
      trigger?.setAttribute('aria-expanded', String(open));
      if (open && trigger) {
        positionMenu(menu, trigger);
        (
          menu.querySelector<HTMLInputElement>('input') ??
          menu.querySelector<HTMLElement>('[aria-selected="true"]') ??
          menu.querySelector<HTMLElement>('[role="option"], [role="menuitemcheckbox"]')
        )?.focus();
      }
    });

  root.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button');
    if (button?.dataset['menuTrigger']) {
      requiredElement(root, `#${button.dataset['menuTrigger']}`).togglePopover();
    } else if (button?.dataset['value']) {
      const menu = button.closest<HTMLElement>('[data-filter-key]');
      if (!menu) return;
      menu.hidePopover();
      root.querySelector<HTMLElement>(`[data-menu-trigger="${menu.id}"]`)?.focus();
      select(requiredData(menu, 'filterKey'), button.dataset['value']);
    }
  });

  let typeahead = '';
  let typedAt = 0;
  root.addEventListener('keydown', event => {
    const target = event.target as HTMLElement;
    const menu = target.closest<HTMLElement>('[data-menu]');
    if (menu) {
      if (event.key === 'Escape') {
        event.preventDefault();
        menu.hidePopover();
        root.querySelector<HTMLElement>(`[data-menu-trigger="${menu.id}"]`)?.focus();
        return;
      }
      if (event.key === 'Tab') {
        menu.hidePopover();
        root.querySelector<HTMLElement>(`[data-menu-trigger="${menu.id}"]`)?.focus();
        return;
      }
      const options = Array.from(
        menu.querySelectorAll<HTMLElement>('[role="option"], [role="menuitemcheckbox"]')
      ).filter(option => !option.hidden);
      const index = options.indexOf(target);
      let next: HTMLElement | undefined;
      if (event.key === 'ArrowDown') next = options[(index + 1) % options.length];
      if (event.key === 'ArrowUp')
        next =
          options[index < 0 ? options.length - 1 : (index - 1 + options.length) % options.length];
      if (event.key === 'Home' && target.tagName !== 'INPUT') next = options[0];
      if (event.key === 'End' && target.tagName !== 'INPUT') next = options[options.length - 1];
      if (
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        target.tagName !== 'INPUT' &&
        event.key !== ' '
      ) {
        const now = Date.now();
        typeahead = (now - typedAt > 700 ? '' : typeahead) + event.key.toLowerCase();
        typedAt = now;
        next = options.find(option =>
          option.textContent?.trim().toLowerCase().startsWith(typeahead)
        );
      }
      if (next) {
        event.preventDefault();
        next.focus();
      }
      return;
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && target.dataset['menuTrigger']) {
      event.preventDefault();
      root.querySelector<HTMLElement>(`#${target.dataset['menuTrigger']}`)?.showPopover();
      return;
    }
  });

  window.addEventListener(SEARCH_OPEN_EVENT, () => {
    const active = document.activeElement?.closest<HTMLElement>('[data-menu]');
    closeMenus();
    if (active) root.querySelector<HTMLElement>(`[data-menu-trigger="${active.id}"]`)?.focus();
  });
  window.addEventListener('resize', closeMenus, { passive: true });
  window.addEventListener('scroll', closeMenus, { passive: true });
  window.addEventListener('pagehide', closeMenus);
  return { closeMenus };
}
