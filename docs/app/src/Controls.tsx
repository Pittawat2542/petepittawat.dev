import { Select, SelectItem } from '../../../src/components/ui/forms/select';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bookmark,
  LayoutGrid,
  List,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { catalog, collections, keys, matches, url, type Entry, type Collection } from './catalog';
import type { Library } from './state';

function Drawer({
  name,
  trigger,
  children,
  shortcut = false,
}: {
  name: string;
  trigger: ReactNode;
  children: ReactNode;
  shortcut?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  function open() {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    el.querySelector('input')?.focus();
  }
  useEffect(() => {
    if (!shortcut) return;
    function keyboard(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('.site-dialog')
      ) {
        e.preventDefault();
        open();
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('keydown', keyboard);
    };
  }, [shortcut]);
  return (
    <>
      <button className="tool" aria-label={name} aria-haspopup="dialog" onClick={open}>
        {trigger}
      </button>
      <dialog
        ref={dialog}
        closedby="any"
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            dialog.current?.close();
          }
        }}
        aria-label={name}
        onClick={e => {
          if ((e.target as Element).closest('a')) dialog.current?.close();
        }}
      >
        <div className="line">
          <strong>{name}</strong>
          <button className="tool" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}

function SearchBox({ guide }: { guide: Entry[] }) {
  const [q, setQ] = useState(''),
    [filter, setFilter] = useState('');
  const results = [...guide, ...catalog].filter(
    e => (!filter || filter === e.kind) && matches(e, q)
  );
  return (
    <div
      className="searchbox"
      onKeyDown={e => {
        if (
          (e.target instanceof Element && e.target.closest('.choice')) ||
          e.nativeEvent.isComposing
        )
          return;
        const links = [...e.currentTarget.querySelectorAll('a')];
        const i = links.findIndex(link => link === e.target);
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement) links[0]?.click();
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (e.key === 'ArrowUp' && i === 0) e.currentTarget.querySelector('input')?.focus();
          else links[i + (e.key === 'ArrowUp' ? -1 : 1)]?.focus();
        }
      }}
    >
      <div className="line">
        <input
          type="search"
          aria-label="Search library"
          placeholder="Find a component, screen or principle…"
          value={q}
          onChange={e => {
            setQ(e.target.value);
          }}
        />
        <Select
          wrapperClassName="library-select"
          aria-label="Collection"
          value={filter}
          onValueChange={setFilter}
        >
          <SelectItem value="">All</SelectItem>
          {keys.map(k => (
            <SelectItem value={k} key={k}>
              {collections[k]}
            </SelectItem>
          ))}
        </Select>
      </div>
      <div className="results">
        {keys.map(k => {
          const items = results.filter(e => e.kind === k);
          return (
            items.length > 0 && (
              <section key={k}>
                <h3>{collections[k]}</h3>
                {items.map(e => (
                  <a key={e.id} href={url(e)}>
                    {e.title}
                    <small>{e.category}</small>
                  </a>
                ))}
              </section>
            )
          );
        })}
        {!results.length && <p role="status">No matches. Try a shorter term or choose All.</p>}
      </div>
    </div>
  );
}
type Props = { kind: Collection | ''; state: Library; guide: Entry[] };
export function Header({ kind, state, guide }: Props) {
  const nav = (
    <nav aria-label="Collections">
      {(['', ...keys] as const).map(k => (
        <a key={k} href={k ? '/' + k + '/' : '/'} aria-current={kind === k ? 'page' : undefined}>
          {k ? collections[k] : 'Overview'}
        </a>
      ))}
    </nav>
  );
  return (
    <header className="mast">
      <div className="wrap line">
        <div className="library-compact">
          <Drawer name="Navigation" trigger={<Menu />}>
            {nav}
          </Drawer>
        </div>
        <a className="identity" href="/">
          <img src="/assets/brand/pete-icon.svg" alt="" width="36" height="36" />
          Design Library
        </a>
        <div className="library-wide">{nav}</div>
        <div className="tools">
          <Drawer
            name="Search"
            shortcut
            trigger={
              <>
                <Search />
                <span>Search</span>
                <kbd>⌘ K</kbd>
              </>
            }
          >
            <SearchBox guide={guide} />
          </Drawer>
          <a className="tool" href="/components/?category=Saved" aria-label="Saved components">
            <Bookmark fill={state.saved.size ? 'currentColor' : 'none'} />
          </a>
          <button
            className="tool"
            aria-pressed={state.dark}
            aria-label="Dark mode"
            onClick={() => {
              state.setDark(!state.dark);
            }}
          >
            {state.dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Save({ entry, state }: { entry: Entry; state: Library }) {
  const saved = state.saved.has(entry.id);
  return (
    <button
      className="tool"
      aria-label={'Save ' + entry.title}
      aria-pressed={saved}
      onClick={() => {
        state.toggle(entry.id);
      }}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
export function comparable(e: Entry) {
  return (
    e.kind !== 'foundations' ||
    ['colors', 'typography', 'layout', 'spacing', 'shape'].includes(e.id)
  );
}
export function Toolbar({
  state,
  kind,
  entry,
  groups,
}: {
  state: Library;
  kind: Collection;
  entry?: Entry | undefined;
  groups: string[];
}) {
  const { params, update } = state;
  function segment(
    label: string,
    key: string,
    current: string,
    options: Record<string, ReactNode>
  ) {
    return (
      <div className="switcher" role="group" aria-label={label}>
        {Object.entries(options).map(([value, text]) => (
          <button
            key={value}
            aria-label={typeof text === 'string' ? text : value + ' view'}
            aria-pressed={value === current}
            onClick={() => {
              update(key, value);
            }}
          >
            {text}
          </button>
        ))}
      </div>
    );
  }
  const hasFilters =
    !entry || (kind !== 'components' && (entry.id !== 'menu' || state.mode === 'both'));
  const controls = (
    <>
      {!entry && (
        <Select
          wrapperClassName="library-select"
          aria-label="Category"
          value={params.get('category') ?? ''}
          onValueChange={(value: string) => {
            update('category', value);
          }}
        >
          <SelectItem value="">All categories</SelectItem>
          {groups.map(g => (
            <SelectItem value={g} key={g}>
              {g}
            </SelectItem>
          ))}
        </Select>
      )}
      {kind !== 'components' &&
        entry?.id !== 'menu' &&
        segment('Device', 'device', state.device, { desktop: 'Desktop', mobile: 'Mobile' })}
      {entry?.id === 'colors' &&
        segment('Color format', 'format', state.format, { hex: 'HEX', rgb: 'RGB' })}
      {entry?.id === 'typography' &&
        segment('Language', 'lang', state.lang, { en: 'English', th: 'ไทย' })}
      {entry?.kind === 'screens' && state.mode === 'both' && (
        <button
          className="tool"
          aria-pressed={params.get('sync') !== 'off'}
          onClick={() => {
            update('sync', params.get('sync') === 'off' ? '' : 'off');
          }}
        >
          Sync scroll
        </button>
      )}
      {!entry &&
        segment('Display', 'view', params.get('view') === 'list' ? 'list' : 'grid', {
          grid: <LayoutGrid />,
          list: <List />,
        })}
    </>
  );
  return (
    <div className="toolbar">
      {!entry && (
        <input
          aria-label={'Filter ' + kind}
          type="search"
          placeholder={'Filter ' + kind + '…'}
          value={params.get('q') ?? ''}
          onChange={e => {
            update('q', e.target.value, true);
          }}
        />
      )}
      {hasFilters && (
        <>
          <div className="library-wide">{controls}</div>
          <div className="library-compact">
            <Drawer name="Filters" trigger={<SlidersHorizontal />}>
              <div className="filters">{controls}</div>
            </Drawer>
          </div>
        </>
      )}
      {(!entry || comparable(entry)) &&
        segment('Design version', 'mode', state.mode, {
          current: 'Before',
          both: 'Compare',
          new: 'Redesign',
        })}
    </div>
  );
}
