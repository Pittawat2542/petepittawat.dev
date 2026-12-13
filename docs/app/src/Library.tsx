import { useEffect, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Check,
  Layers,
  BookOpen,
  PanelsTopLeft,
  Shapes,
} from 'lucide-react';
import {
  catalog,
  keys,
  collections,
  matches,
  related,
  url,
  type Collection,
  type Entry,
} from './catalog';
import { useLibrary, type Library as State } from './state';
import { Header, Save, Toolbar, hasOpenDialog } from './Controls';
import { Preview } from './Previews';

type Props = {
  kind: Collection | '';
  guide: Entry[];
  entry?: Entry | undefined;
  children?: ReactNode;
  samples: Record<string, string>;
};
const intro = {
  foundations: 'Explore the visual rules behind the interface, from the Browline mark to motion.',
  components: 'Compare individual parts, their states and the screens that use them.',
  screens: 'Explore complete pages and overlays at desktop and mobile widths.',
};
const icons = {
  philosophy: BookOpen,
  foundations: Shapes,
  components: Layers,
  screens: PanelsTopLeft,
};
function SourceLink({ source }: { source: string }) {
  return (
    <>
      Before source ·{' '}
      <a
        href={
          'https://github.com/Pittawat2542/petepittawat.dev/blob/5e544a93ef9eba87d9d67643e84f32c63bbf6f81/' +
          source
        }
      >
        {source} <ArrowUpRight />
      </a>{' '}
    </>
  );
}

function Cover({ kind }: { kind: Collection }) {
  return (
    <div className={'library-cover ' + kind} aria-hidden="true">
      {kind === 'philosophy' ? (
        <div className="paper">
          <b>01</b>
          <strong>
            Purposeful
            <br />
            storytelling
          </strong>
          <i />
          <i />
        </div>
      ) : kind === 'foundations' ? (
        <>
          <strong>Aa</strong>
          <div className="chips">
            {['blue', 'violet', 'mint', 'amber'].map(c => (
              <i key={c} style={{ background: 'var(--pittawat-' + c + ')' }} />
            ))}
          </div>
        </>
      ) : kind === 'components' ? (
        <>
          <span className="action">
            Explore <ArrowRight />
          </span>
          <span className="check">
            <Check />
          </span>
          <span className="pill">Research</span>
          <span className="library-switch" />
        </>
      ) : (
        <div className="browser">
          <div>● ● ●</div>
          <img src="/assets/screen-previews/home-1200.jpg" width="1200" height="3287" alt="" />
        </div>
      )}
    </div>
  );
}
function Overview({ guide, state }: { guide: Entry[]; state: State }) {
  const decisions = guide.filter(e => e.category === 'Decisions');
  const saved = catalog.filter(e => e.kind === 'components' && state.saved.has(e.id));
  return (
    <>
      <section className="library-hero">
        <div>
          <small>petepittawat.dev</small>
          <h1>Design Library</h1>
          <p>Explore the principles, building blocks and screens behind Pete’s website.</p>
        </div>
        <div className="blueprint" aria-hidden="true">
          <img src="/assets/brand/pete-mark.svg" alt="" />
          <i />
          <i />
        </div>
      </section>
      <h2>Collections</h2>
      <div className="collections">
        {keys.map(k => {
          const Icon = icons[k];
          return (
            <a key={k} className="card" href={'/' + k + '/'}>
              <Cover kind={k} />
              <div className="caption">
                <div>
                  <strong>
                    <Icon />
                    {collections[k]}
                  </strong>
                  <small>
                    {k === 'philosophy'
                      ? guide.filter(g => g.category === 'Principles' && /^\d+\./.test(g.title))
                          .length + ' principles'
                      : catalog.filter(e => e.kind === k).length +
                        ' ' +
                        (k === 'foundations' ? 'topics' : k)}
                  </small>
                </div>
                <ArrowUpRight />
              </div>
            </a>
          );
        })}
      </div>
      <div className="lower">
        <section>
          <div className="line">
            <h2>Approved decisions</h2>
            <a href="/philosophy/decisions/">
              View all <ArrowRight />
            </a>
          </div>
          <div className="decisions">
            {decisions.map(e => (
              <a key={e.id} href={url(e)}>
                {e.title}
              </a>
            ))}
          </div>
        </section>
        <section>
          <h2>
            <Bookmark /> Saved components
          </h2>
          {saved.length ? (
            <div className="links">
              {saved.map(e => (
                <a href={url(e)} key={e.id}>
                  {e.title}
                </a>
              ))}
            </div>
          ) : (
            <p>
              Use the bookmark on a <a href="/components/">component</a> to keep it here.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
function Browser({
  kind,
  entry,
  samples,
  state,
}: {
  kind: Exclude<Collection, 'philosophy'>;
  entry: Entry | undefined;
  samples: Props['samples'];
  state: State;
}) {
  const entries = catalog.filter(e => e.kind === kind);
  const groups = [...new Set(entries.map(e => e.category))];
  if (kind === 'components') groups.unshift('Saved');
  const category = state.params.get('category');
  const items = entries.filter(
    e =>
      (!category ||
        !groups.includes(category) ||
        category === e.category ||
        (category === 'Saved' && state.saved.has(e.id))) &&
      matches(e, state.params.get('q') ?? '')
  );
  const index = entry ? items.findIndex(item => item.id === entry.id) : -1;
  useEffect(() => {
    if (!entry || index < 0) return;
    function navigate(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        hasOpenDialog() ||
        (event.target instanceof Element &&
          event.target.closest('input,select,textarea,.choice,[contenteditable]'))
      )
        return;
      const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      const target = items[index + direction];
      if (direction && target) window.location.assign(url(target) + state.search);
    }
    document.addEventListener('keydown', navigate);
    return () => {
      document.removeEventListener('keydown', navigate);
    };
  }, [items, index, entry, state.search]);
  const others = entry ? related(entry) : [];
  const link = (item: Entry) => url(item) + state.search;
  const toolbar = <Toolbar groups={groups} state={state} kind={kind} entry={entry} />;
  if (entry) {
    const ref = entry.reference;
    const prev = items[index - 1],
      next = items[index + 1];
    return (
      <>
        <div className="line breadcrumb">
          <a href={'/' + kind + '/' + state.search}>
            <ArrowLeft />
            {collections[kind]}
          </a>
          {index >= 0 && (
            <div className="tools">
              {prev && (
                <a className="tool" href={link(prev)} aria-label="Previous">
                  <ChevronLeft />
                </a>
              )}{' '}
              {index + 1} / {items.length}{' '}
              {next && (
                <a className="tool" href={link(next)} aria-label="Next">
                  <ChevronRight />
                </a>
              )}
            </div>
          )}
        </div>
        <small>
          {entry.category} {entry.path && ' · ' + entry.path}
        </small>
        <div className="line">
          <h1>{entry.title}</h1>
          {kind === 'components' && <Save entry={entry} state={state} />}
        </div>
        {kind !== 'components' && <p>{entry.description}</p>}
        {entry.usage && <p>{entry.usage}</p>}
        {toolbar}
        <Preview entry={entry} state={state} detail sample={samples[entry.id]} />
        {entry.source && (
          <p className="source">
            <SourceLink source={entry.source} />
            {ref && (
              <a
                href={
                  'https://ui.shadcn.com/docs/components/radix/' +
                  (ref === 'ItemMedia' ? 'item' : ref.toLowerCase())
                }
              >
                shadcn/ui {ref} <ArrowUpRight />
              </a>
            )}
          </p>
        )}
        {entry.subcomponents && (
          <section className="component-parts">
            <h2>Composition and examples</h2>
            {entry.id === 'DropdownMenu' && (
              <p>
                For choices, use <a href="/components/Select/">Select</a> or a searchable{' '}
                <a href="/components/Combobox/">Combobox</a>.
              </p>
            )}
            {entry.subcomponents.map(part => (
              <details
                key={part.id}
                open={entry.id === 'Select' || entry.id === 'SearchModal' ? true : undefined}
              >
                <summary>{part.title ?? part.id}</summary>
                <div id={part.id}>
                  <Preview
                    entry={{
                      kind: 'components',
                      category: entry.category,
                      id: part.id,
                      title: part.title ?? part.id,
                      before: part.before,
                      description: part.after,
                    }}
                    state={state}
                    detail
                    sample={samples[part.id]}
                  />
                  {part.source && (
                    <p className="source">
                      <SourceLink source={part.source} />
                    </p>
                  )}
                </div>
              </details>
            ))}
          </section>
        )}
        {others.length > 0 && (
          <>
            <h2>{kind === 'screens' ? 'Components on this screen' : 'Used on'}</h2>
            <div className="links">
              {others.map(e => (
                <a key={e.id} href={url(e) + '?mode=' + state.mode + '&device=' + state.device}>
                  {e.title}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </>
        )}
      </>
    );
  }
  const list = state.params.get('view') === 'list';
  return (
    <>
      <div className="lead">
        <h1>{collections[kind]}</h1>
        <p>{intro[kind]}</p>
      </div>
      {toolbar}
      <p className="count" role="status">
        {items.length} of {entries.length} {kind}
      </p>
      {!items.length && (
        <p>
          {category === 'Saved' ? 'No saved components match.' : 'No matches.'}{' '}
          <a href={'/' + kind + '/'}>Clear filters</a>
        </p>
      )}
      {groups
        .filter(g => g !== 'Saved')
        .map(g => {
          const filtered = items.filter(e => e.category === g);
          return (
            filtered.length > 0 && (
              <section key={g}>
                <h2>{g}</h2>
                <div className={list ? 'listing' : 'gallery'}>
                  {filtered.map(e => (
                    <article className="card" key={e.id}>
                      {!list && <Preview entry={e} state={state} sample={samples[e.id]} />}
                      <div className="caption">
                        <a href={link(e)}>
                          {e.title}
                          <ArrowUpRight />
                        </a>
                        {list && <p>{e.description}</p>}
                        {kind === 'components' && <Save entry={e} state={state} />}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          );
        })}
    </>
  );
}
export default function Library({ kind, entry, guide, samples, children }: Props) {
  const state = useLibrary();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.dark);
  }, [state.dark]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header kind={kind} state={state} guide={guide} />
      <main className="wrap" id="main">
        {!kind ? (
          <Overview guide={guide} state={state} />
        ) : kind === 'philosophy' ? (
          children
        ) : (
          <Browser state={state} kind={kind} samples={samples} entry={entry} />
        )}
      </main>
    </>
  );
}
