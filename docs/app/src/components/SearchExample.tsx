import { useEffect, useRef, useState } from 'react';
import { SearchDialog } from '@/components/layout/SearchModal';
import { useSearchSession } from '@/components/search/useSearchController';
import type { SearchItem, SearchItemType } from '@/components/search/types';
import { Button } from '@/components/ui/navigation/Button';

function sample(type: SearchItemType, title: string, tags?: string[]): SearchItem {
  const id = title.toLowerCase().replaceAll(' ', '-');
  return {
    id,
    title,
    type,
    tags,
    locale: 'en',
    availableLocales: ['en'],
    localizedUrl: '#' + id,
    date: type === 'page' ? undefined : '2026-09-12',
  };
}

const items = [
  sample('blog', 'How AI agents work', ['AI', 'Agents']),
  sample('talk', 'Building AI agents', ['AI', 'Workflow']),
  sample('project', 'AI evaluation toolkit', ['AI', 'Python']),
  sample('publication', 'Evaluating AI reasoning', ['AI', 'Reasoning']),
  sample('blog', 'Flutter for the web', ['Flutter', 'Web']),
  ...['Blog', 'Projects', 'Publications', 'Talks', 'About'].map(title => sample('page', title)),
];

export function SearchExample() {
  const example = new URLSearchParams(window.location.search).get('example');
  const [open, setOpen] = useState(true);
  const [destination, setDestination] = useState('');
  const [recent, setRecent] = useState(example === 'history' ? ['AI', '#Web', 'Flutter'] : []);
  const [failed, setFailed] = useState(example === 'error');
  const loaded = !failed && example !== 'loading';
  const trigger = useRef<HTMLButtonElement>(null);
  const session = useSearchSession({
    open,
    setOpen,
    restoreFocus: () => trigger.current?.focus(),
    data: {
      items: loaded ? items : [],
      loaded,
      failed,
      retry: () => {
        setFailed(false);
      },
    },
    history: {
      recent,
      clearRecent: () => {
        setRecent([]);
      },
      saveRecent: value => {
        setRecent(prev => [value, ...prev.filter(item => item !== value)]);
      },
    },
    initialQuery:
      example === 'tags'
        ? '#A'
        : example === 'empty'
          ? 'Flutter'
          : example === 'results' || example === 'filtered' || example === 'error'
            ? 'AI'
            : '',
    ...(example === 'filtered' || example === 'empty'
      ? { initialTypes: new Set<SearchItemType>(['project', 'talk']) }
      : {}),
  });

  // Keep sample links and Enter navigation inside this frame.
  useEffect(() => {
    function showDestination() {
      const page = items.find(item => item.localizedUrl === window.location.hash);
      if (!page) return;
      setDestination(page.title);
      setOpen(false);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    showDestination();
    window.addEventListener('hashchange', showDestination);
    return () => {
      window.removeEventListener('hashchange', showDestination);
    };
  }, []);

  return (
    <>
      {!open && destination && <p>Opened {destination}</p>}
      <Button
        style={{ visibility: open ? 'hidden' : 'visible' }}
        ref={trigger}
        onClick={() => {
          setOpen(true);
        }}
      >
        Open search
      </Button>
      <SearchDialog session={session} />
    </>
  );
}
