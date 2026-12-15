/**
 * Scroll state management for header
 */

export interface ScrollController {
  init(): void;
  cleanup(): void;
}

export function createScrollController(): ScrollController {
  let scrollFrame = 0;
  let header: HTMLElement | null = null;

  const readScrollState = () => (window.scrollY > 6 ? 'true' : 'false');

  const writeScrollState = (value: string) => {
    if (header && header.dataset['scrolled'] !== value) {
      header.dataset['scrolled'] = value;
    }
  };

  const scheduleScrollUpdate = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      writeScrollState(readScrollState());
    });
  };

  const init = () => {
    header = document.getElementById('site-header');
    scheduleScrollUpdate();
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  };

  const cleanup = () => {
    if (scrollFrame) {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
    }
    window.removeEventListener('scroll', scheduleScrollUpdate);
    header = null;
  };

  return { init, cleanup };
}
