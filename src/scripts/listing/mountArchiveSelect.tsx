import 'astro:scripts/before-hydration.js';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import ArchiveSelect from '@/components/listing/ArchiveSelect';
import { allowsMultiple, listingOptions, type ListingItem, type ListingState } from '@/lib/listing';
import { requiredElement } from './dom';

// Replace only the activated static control. Cards and topic search need no React runtime.
export function mountArchiveSelect(
  host: HTMLElement,
  field: string,
  state: ListingState,
  getItems: () => ListingItem[],
  render: () => void,
  event: MouseEvent | KeyboardEvent
) {
  const focused = host.contains(document.activeElement);
  const root = createRoot(host);
  function update() {
    const selected = state.filters[field];
    root.render(
      <ArchiveSelect
        field={field}
        values={listingOptions(getItems(), [field])[field] ?? []}
        value={allowsMultiple(field) ? (selected ?? []) : (selected?.[0] ?? 'all')}
        onChange={value => {
          if (value === 'all' || !value.length) delete state.filters[field];
          else state.filters[field] = Array.isArray(value) ? value : [value];
          render();
        }}
      />
    );
  }
  flushSync(update);
  if (focused) {
    const trigger = requiredElement(host, '[role=combobox]');
    trigger.focus({ preventScroll: true });
    if (event instanceof KeyboardEvent)
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: event.key, bubbles: true, cancelable: true })
      );
    else trigger.click();
  }
  return update;
}
