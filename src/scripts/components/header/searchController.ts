import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import type * as SearchModule from '@/scripts/mount-search';
import { isSaveDataEnabled } from '@/scripts/network';
import { openSearch } from '@/scripts/openSearch';
import { loadSearchData } from '@/scripts/search-data';

export interface SearchController {
  init(): void;
  cleanup(): void;
}

export function createSearchController(): SearchController {
  let activeCleanup: (() => void) | null = null;

  const init = () => {
    if (activeCleanup) return;
    let modulePromise: Promise<typeof SearchModule> | undefined;
    let connectTimer: number | undefined;

    const loadModule = () => {
      modulePromise ??= import('@/scripts/mount-search').catch(error => {
        modulePromise = undefined;
        throw error;
      });
      return modulePromise;
    };

    const requestSearch = (event?: Event) => {
      openSearch(event?.currentTarget instanceof HTMLElement ? event.currentTarget : null);
      void loadModule()
        .then(module => {
          module.mountSearch();
        })
        .catch(() => {
          const host = document.getElementById('search-modal-host');
          if (!host) return;
          host.replaceChildren();
          const retry = document.createElement('button');
          retry.textContent =
            document.documentElement.lang === 'th'
              ? 'ไม่สามารถโหลดการค้นหาได้ ลองใหม่'
              : 'Search could not load. Retry';
          retry.className = buttonVariants({ className: 'top-20 right-6 z-50' });
          retry.style.position = 'fixed';
          retry.type = 'button';
          retry.addEventListener('click', () => {
            // WebKit can retain a failed module in its module map. A fresh
            // document also recovers stale chunk URLs after a static deployment.
            const resume = new URL(window.location.href);
            resume.searchParams.set('open-search', '1');
            window.location.assign(resume);
          });
          host.append(retry);
          retry.focus();
        });
    };

    const trackedButtons = new Set<HTMLButtonElement>();

    const prefetchSearchIndex = () => {
      if (isSaveDataEnabled()) return;
      void loadModule().catch(() => {});
      void loadSearchData().catch(() => {});
    };

    const registerButton = (button: Element | null) => {
      if (!button || !(button instanceof HTMLButtonElement) || trackedButtons.has(button)) {
        return;
      }
      trackedButtons.add(button);
      button.addEventListener('click', requestSearch);
      button.addEventListener('mouseenter', prefetchSearchIndex, { once: true, passive: true });
      button.addEventListener('focus', prefetchSearchIndex, { once: true });
      button.addEventListener('touchstart', prefetchSearchIndex, { once: true, passive: true });
    };

    const connectButtons = () => {
      connectTimer = undefined;
      document.querySelectorAll<HTMLButtonElement>('[data-open-search]').forEach(registerButton);
    };

    connectButtons();

    if (trackedButtons.size === 0) {
      connectTimer = window.setTimeout(connectButtons, 150);
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        prefetchSearchIndex();
        requestSearch();
      }
    };

    window.addEventListener('keydown', handleKeydown);
    window.dispatchEvent(new Event('site:search-ready'));
    const resume = new URL(window.location.href);
    if (resume.searchParams.get('open-search') === '1') {
      resume.searchParams.delete('open-search');
      window.history.replaceState(window.history.state, '', resume);
      [...trackedButtons].find(button => button.getClientRects().length)?.focus();
      requestSearch();
    } else if (document.documentElement.dataset['searchRequested'] === 'true') requestSearch();

    activeCleanup = () => {
      window.clearTimeout(connectTimer);
      connectTimer = undefined;
      trackedButtons.forEach(button => {
        button.removeEventListener('click', requestSearch);
        button.removeEventListener('mouseenter', prefetchSearchIndex);
        button.removeEventListener('focus', prefetchSearchIndex);
        button.removeEventListener('touchstart', prefetchSearchIndex);
      });
      trackedButtons.clear();
      window.removeEventListener('keydown', handleKeydown);
    };
  };

  const cleanup = () => {
    activeCleanup?.();
    activeCleanup = null;
  };

  return { init, cleanup };
}
