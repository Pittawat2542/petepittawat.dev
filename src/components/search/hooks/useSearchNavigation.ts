import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { buildHref } from '../utils';
import type { AugmentedSearchItem } from '../types';

export const searchResultsId = 'site-search-results';
export const searchResultId = (index: number) => `${searchResultsId}-${index}`;

// Safari can clear isComposing before the confirming Enter. Only use the legacy
// IME signal for that case, never for identifying navigation keys.
function isImeInput(event: { isComposing: boolean; key: string; keyCode?: number }) {
  return event.isComposing || (event.key === 'Enter' && event.keyCode === 229);
}

export function useSearchNavigation(
  results: AugmentedSearchItem[],
  onItemSelected: (item: AugmentedSearchItem) => void
) {
  const [activeIndex, setActiveIndex] = useState(0);
  const navigating = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const row = listRef.current?.children[activeIndex];
    const scroller = listRef.current?.parentElement;
    if (!row || !scroller) return;
    const rowBounds = row.getBoundingClientRect();
    const scrollBounds = scroller.getBoundingClientRect();
    if (rowBounds.top < scrollBounds.top) {
      scroller.scrollTop += rowBounds.top - scrollBounds.top;
    } else if (rowBounds.bottom > scrollBounds.bottom) {
      scroller.scrollTop += rowBounds.bottom - scrollBounds.bottom;
    }
  }, [activeIndex]);

  const select = (item: AugmentedSearchItem) => {
    setActiveIndex(0);
    onItemSelected(item);
  };

  const onResultKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key, nativeEvent } = event;
    if (!results.length || isImeInput(nativeEvent)) return;

    switch (key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'PageDown':
      case 'PageUp': {
        event.preventDefault();
        navigating.current = true;
        const step = key.startsWith('Page') ? 5 : 1;
        const offset = key.endsWith('Down') ? step : -step;
        setActiveIndex(index => Math.max(0, Math.min(index + offset, results.length - 1)));
        break;
      }
      case 'Home':
      case 'End':
        if (!navigating.current || event.shiftKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        setActiveIndex(key === 'Home' ? 0 : results.length - 1);
        break;
      case 'Enter': {
        const item = results[activeIndex];
        if (!item) return;
        event.preventDefault();
        const href = buildHref(item);
        select(item);
        if (event.metaKey || event.ctrlKey) {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.assign(href);
        }
        break;
      }
    }
  };

  return {
    select,
    activeIndex,
    setActiveIndex,
    navigating,
    listRef,
    inputRef,
    onResultKeyDown,
    getHref: buildHref,
  };
}
