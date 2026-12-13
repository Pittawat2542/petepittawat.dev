import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogBody,
} from '@/components/ui/core/dialog';
import { Select, SelectItem } from '../../../src/components/ui/forms/select';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Bookmark,
  LayoutGrid,
  List,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { catalog, collections, keys, matches, url, type Entry, type Collection } from './catalog';
import type { Library } from './state';

export function hasOpenDialog() {
  return Boolean(document.querySelector('[data-slot="dialog-content"]'));
}

function LibraryDialog({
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
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!shortcut) return;
    function keyboard(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!hasOpenDialog()) setOpen(true);
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('keydown', keyboard);
    };
  }, [shortcut]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="tool" aria-label={name}>
        {trigger}
      </DialogTrigger>
      <DialogContent
        className="library-dialog"
        aria-describedby={undefined}
        onOpenAutoFocus={event => {
          const input = (event.target as HTMLElement).querySelector('input[type="search"]');
          if (input instanceof HTMLInputElement) {
            event.preventDefault();
            input.focus();
          }
        }}
        onEscapeKeyDown={event => {
          // Radix handles Escape in capture, before the select can close its menu.
          if (document.activeElement?.closest('.choice')?.querySelector(':popover-open'))
            event.preventDefault();
        }}
        onClick={event => {
          if ((event.target as Element).closest('a')) setOpen(false);
        }}
      >
        <DialogHeader closeLabel={'Close ' + name}>
          <DialogTitle>{name}</DialogTitle>
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function LibrarySearch({ guide }: { guide: Entry[] }) {
  const [q, setQ] = useState(''),
    [filter, setFilter] = useState('');
  const results = [...guide, ...catalog].filter(
    e => (!filter || filter === e.kind) && matches(e, q)
  );
  return (
    <LibraryDialog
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
    </LibraryDialog>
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
          <LibraryDialog name="Navigation" trigger={<Menu />}>
            {nav}
          </LibraryDialog>
        </div>
        <a className="identity" href="/">
          <img src="/assets/brand/pete-icon.svg" alt="" width="36" height="36" />
          Design Library
        </a>
        <div className="library-wide">{nav}</div>
        <div className="tools">
          <LibrarySearch guide={guide} />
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
  const showLanguage = entry?.id === 'typography' || entry?.id === 'Footer';
  const hasFilters =
    !entry ||
    showLanguage ||
    (kind !== 'components' && (entry.id !== 'menu' || state.mode === 'both'));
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
      {showLanguage && segment('Language', 'lang', state.lang, { en: 'English', th: 'ไทย' })}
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
            <LibraryDialog name="Filters" trigger={<SlidersHorizontal />}>
              <div className="filters">{controls}</div>
            </LibraryDialog>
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
