import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
import { setStoredBlogLocalePreference } from '@/lib/blog-locale-preference';
import type { ListingState } from '@/lib/listing';
import { requiredData, requiredElement } from './dom';

import { readResults } from './results';

type Locale = ListingState['locale'];

export function createLocaleController(
  root: HTMLElement,
  content: HTMLElement,
  state: ListingState,
  onChange: (results?: ReturnType<typeof readResults>) => void
) {
  const status = requiredElement(root, '[data-locale-status]');
  const buttons = root.querySelectorAll<HTMLButtonElement>('button[data-locale]');
  const fragments = new Map<Locale, DocumentFragment>();
  let locale: Locale = 'en';
  let request = 0;
  let pending: Promise<string> | undefined;

  async function readFragment(next: Locale) {
    const cached = fragments.get(next);
    if (cached) return cached;
    // English ships in the document. Only Thai ever needs a network request.
    pending ??= fetch(requiredData(root, 'localeUrl'))
      .then(response => {
        if (!response.ok) throw new Error('Language unavailable');
        return response.text();
      })
      .finally(() => {
        pending = undefined;
      });
    const template = document.createElement('template');
    template.innerHTML = await pending;
    return template.content;
  }

  async function select(next: Locale, fromUrl = false) {
    // A click on the current locale also invalidates an earlier in-flight request.
    const id = ++request;
    state.locale = next;
    if (next === locale) {
      status.hidden = true;
      setStoredBlogLocalePreference(next);
      if (!fromUrl) onChange();
      return;
    }

    status.hidden = false;
    status.textContent = 'Loading language…';
    let fragment: DocumentFragment;
    let results: ReturnType<typeof readResults>;
    try {
      fragment = await readFragment(next);
      if (id !== request) return;
      results = readResults(root, fragment);
    } catch {
      if (id !== request) return;
      state.locale = locale;
      status.textContent = 'Could not load this language. ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = buttonVariants({ variant: 'subtle', size: 'sm' });
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => {
        void select(next);
      });
      status.append(retry);
      return;
    }
    if (id !== request) return;

    const current = document.createDocumentFragment();
    current.append(...Array.from(content.childNodes));
    fragments.set(locale, current);
    content.append(fragment);
    // Detached cards may have missed theme changes while another locale was visible.
    document.dispatchEvent(new Event('listing:locale'));
    fragments.delete(next);
    locale = next;
    for (const button of buttons) {
      const selected = button.dataset['locale'] === locale;
      button.setAttribute('aria-pressed', String(selected));
    }
    setStoredBlogLocalePreference(locale);
    status.hidden = true;
    onChange(results);
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      void select(button.dataset['locale'] === 'th' ? 'th' : 'en');
    });
  }
  return { restore: () => select(state.locale, true) };
}
