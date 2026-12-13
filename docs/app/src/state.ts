import { useSyncExternalStore } from 'react';
import { alias } from './catalog';
const change = 'library-change';
function subscribe(notify: () => void) {
  const events = ['popstate', 'storage', 'resize', change];
  events.forEach(e => {
    window.addEventListener(e, notify);
  });
  return () => {
    events.forEach(e => {
      window.removeEventListener(e, notify);
    });
  };
}
function read(key: string) {
  try {
    return localStorage.getItem('pete.library.' + key);
  } catch {
    return null;
  }
}
const memory = new Map<string, string>();
function usePreference<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => memory.get(key) ?? read(key),
    () => null
  );
  let value = fallback;
  try {
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    /* Ignore obsolete preferences. */
  }
  function set(next: T) {
    const raw = JSON.stringify(next);
    try {
      localStorage.setItem('pete.library.' + key, raw);
    } catch {
      memory.set(key, raw);
    }
    window.dispatchEvent(new Event(change));
  }
  return [value, set] as const;
}
export function useLibrary() {
  const [dark, setDark] = usePreference('dark', false);
  const [stored, save] = usePreference<string[]>('saved', []);
  const saved = new Set(Array.isArray(stored) ? stored.map(alias) : []);
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ''
  );
  const narrow = useSyncExternalStore(
    subscribe,
    () => window.innerWidth < 760,
    () => false
  );
  const params = new URLSearchParams(search);
  if (params.get('category') === 'Articles & MDX') params.set('category', 'Content & MDX');
  if (params.get('category') === 'Blog') params.delete('category');
  if (params.get('category') === 'Container') params.set('category', 'Cards');
  function update(key: string, value: string, replace = false) {
    const next = new URL(window.location.href);
    if (value) next.searchParams.set(key, value);
    else next.searchParams.delete(key);
    window.history[replace ? 'replaceState' : 'pushState'](null, '', next);
    window.dispatchEvent(new Event(change));
  }
  function toggle(id: string) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    save([...saved]);
  }
  const mode = params.get('mode');
  return {
    params,
    update,
    dark: dark === true,
    setDark,
    saved,
    toggle,
    search,
    mode: mode === 'current' || mode === 'new' ? mode : 'both',
    device:
      params.get('device') === 'mobile' || (!params.has('device') && narrow) ? 'mobile' : 'desktop',
    lang: params.get('lang') === 'th' ? 'th' : 'en',
    format: params.get('format') === 'rgb' ? 'rgb' : 'hex',
  };
}
export type Library = ReturnType<typeof useLibrary>;
