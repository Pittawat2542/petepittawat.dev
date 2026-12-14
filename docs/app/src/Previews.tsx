import { enableFigureLightbox } from '@/scripts/figure-lightbox';
import { ContentControls } from './components/ContentControls';
import { SearchPreview } from './components/SearchPreview';
import { NavbarPreview } from './components/NavbarPreview';
import { ArchivePreview } from './components/ArchivePreview';
import { SegmentedControl } from '@/components/ui/core/SegmentedControl';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Bookmark, Check, MousePointer2, Search, Star } from 'lucide-react';
import { CollectionPreview } from './components/CollectionPreview';
import { BlogCardPreview } from './components/BlogCardPreview';
import { DialogPreview } from './components/DialogPreview';
import { componentParents } from './catalog';
import { CorePreview, coreIds } from './components/CorePreview';
import { CardPreview } from './components/CardPreview';
import { bindMark } from './components/examples.js';
import {
  FormPreview,
  isFormPreview,
  SelectItemStates,
  SelectGroupExamples,
} from './components/FormPreview';
import { comparable } from './Controls';
import type { Entry } from './catalog';
import type { Library } from './state';

type Props = { entry: Entry; state: Library; detail?: boolean; sample?: string | undefined };
function FoundationArt({ id, old }: { id: string; old: boolean }) {
  let art: ReactNode;
  switch (id) {
    case 'logo':
      art = <img width="140" alt="" src="/assets/brand/pete-mark.svg" />;
      break;
    case 'colors':
      art = (
        old
          ? [
              'var(--color-accent-primary)',
              'var(--color-accent-violet)',
              'var(--color-accent-mint)',
              'var(--color-accent-warm)',
            ]
          : [
              'var(--pittawat-blue)',
              'var(--pittawat-violet)',
              'var(--pittawat-mint)',
              'var(--pittawat-amber)',
            ]
      ).map(c => <i key={c} style={{ background: c }} />);
      break;
    case 'typography':
      art = <strong style={{ fontFamily: 'var(--font-heading)' }}>Aa กข</strong>;
      break;
    case 'icons':
      art = (
        <>
          <Bookmark />
          <Search />
          <Star />
          <ArrowRight />
        </>
      );
      break;
    case 'interaction':
      art = (
        <span className="action">
          <Check /> Selected <MousePointer2 />
        </span>
      );
      break;
    case 'motion':
      art = (
        <svg viewBox="0 0 200 80" style={{ width: '70%', height: 'auto' }}>
          <path
            d="M4 72 C54 72 42 -12 97 12 S155 24 196 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <circle cx="194" cy="24" r="6" fill="currentColor" />
        </svg>
      );
      break;
    case 'shape':
      art = ['control', 'card', 'dialog'].map(n => (
        <i
          key={n}
          style={{ borderRadius: 'var(--' + (old ? '' : 'preview-') + 'radius-' + n + ')' }}
        />
      ));
      break;
    case 'spacing':
      art = [8, 16, 24, 32, 48].map(n => <i key={n} style={{ width: n, height: old ? 50 : 76 }} />);
      break;
    default:
      art = (
        <div className="columns" style={{ width: old ? '88%' : '70%' }}>
          <i />
          <i />
          <i />
        </div>
      );
  }
  return (
    <div className={'library-art ' + (old ? 'old' : '')} aria-hidden="true">
      {art}
    </div>
  );
}
function SegmentedPreview({ sample, detail }: { sample: string; detail: boolean }) {
  const [active, setActive] = useState('en');
  return (
    <div id={detail ? 'comparison' : undefined} className="stages" inert={!detail}>
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: sample }} />
      <div className="stage new">
        <SegmentedControl
          ariaLabel="Select language"
          value={active}
          options={[
            { value: 'en', label: 'EN', lang: 'en', ariaLabel: 'English' },
            { value: 'th', label: 'ไทย', lang: 'th', ariaLabel: 'ภาษาไทย' },
          ]}
          onSelect={setActive}
        />
      </div>
    </div>
  );
}
function ComponentPreview({ entry, sample, state, detail }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const theme = state.dark ? 'dark' : 'light';
  const galleryFrames: Record<string, [number, string]> = {
    Footer: [900, '/preview/footer/' + state.lang + '/?theme=' + theme],
    Navbar: [390, '/preview/navbar/?mobile&theme=' + theme],
    Archive: [960, '/preview/archive/?theme=' + theme],
    ArchiveToolbar: [720, '/preview/archive/?view=toolbar&theme=' + theme],
    SearchModal: [700, '/preview/search/?example=results&theme=' + theme],
  };
  const gallery = detail ? undefined : galleryFrames[entry.id];
  const searchResults = entry.id === 'SearchResultList';
  const content = detail && entry.category === 'Content & MDX';
  const [choices, setChoices] = useState<Record<string, string>>({});
  const contentValues =
    entry.id === 'Prose'
      ? { Viewport: state.device === 'mobile' ? 'Mobile' : 'Desktop', ...choices }
      : choices;
  const options = new URLSearchParams({ theme, ...(content ? contentValues : {}) });
  if (!detail && entry.id === 'Prose') options.set('Example', 'Text');
  const frameWidth =
    content && entry.id === 'Prose'
      ? contentValues.Viewport === 'Mobile'
        ? 390
        : 800
      : searchResults
        ? 700
        : (entry.previewWidth ?? (!detail ? (entry.galleryWidth ?? gallery?.[0]) : undefined));
  useEffect(() => {
    if (!root.current) return;
    return bindMark(root.current);
  }, [detail, entry]);
  return (
    <div
      className={'specimen ' + (state.dark ? 'dark ' : '') + (detail ? 'detail' : '')}
      data-category={entry.category}
      data-mode={state.mode}
    >
      {content && (
        <ContentControls
          id={entry.id}
          values={contentValues}
          change={(name, value) => {
            setChoices(previous => ({ ...previous, [name]: value }));
          }}
        />
      )}
      {frameWidth ? (
        <div
          className="stages site-example"
          id={detail && !componentParents.has(entry.id) ? 'comparison' : undefined}
        >
          <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: sample ?? '' }} />
          <div className="stage new" inert={!detail}>
            <Mock
              entry={entry}
              width={frameWidth}
              detail={Boolean(detail)}
              interactive={Boolean(detail)}
              src={
                searchResults
                  ? '/preview/search/?example=results&theme=' + theme
                  : (gallery?.[1] ?? '/preview/component/' + entry.id + '/?' + options.toString())
              }
            />
          </div>
        </div>
      ) : coreIds.includes(entry.id) ? (
        <CorePreview key={entry.id} id={entry.id} before={sample ?? ''} detail={Boolean(detail)} />
      ) : ['Card', 'BasicCard', 'FeaturedCard', 'CardDetailsTemplate'].includes(entry.id) ? (
        <CardPreview
          key={entry.id}
          root={root}
          id={entry.id}
          before={sample ?? ''}
          detail={Boolean(detail)}
        />
      ) : detail && entry.id === 'Footer' && sample ? (
        <div id="comparison" className="stages footer-preview">
          <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: sample }} />
          <div className="stage new">
            {[1200, 390].map(width => (
              <div className="footer-example" key={width}>
                <small>{width === 1200 ? 'Desktop' : 'Mobile'}</small>
                <Mock
                  entry={entry}
                  width={width}
                  detail
                  interactive
                  src={
                    '/preview/footer/' + state.lang + '/?theme=' + (state.dark ? 'dark' : 'light')
                  }
                />
              </div>
            ))}
          </div>
        </div>
      ) : detail && entry.id === 'SearchModal' && sample ? (
        <SearchPreview state={state} sample={sample} />
      ) : detail && entry.id === 'Navbar' ? (
        <NavbarPreview dark={state.dark} />
      ) : entry.id === 'SegmentedControl' && sample ? (
        <SegmentedPreview sample={sample} detail={Boolean(detail)} />
      ) : detail && entry.category === 'Archives' && sample ? (
        <ArchivePreview
          key={entry.id}
          sample={sample}
          dark={state.dark}
          toolbarOnly={entry.id === 'ArchiveToolbar'}
        />
      ) : detail &&
        sample &&
        ['CollectionCard', 'ProjectCard', 'TalkCard', 'PublicationCard'].includes(entry.id) ? (
        <CollectionPreview key={entry.id} sample={sample} dark={state.dark} />
      ) : detail && entry.id === 'BlogCard' && sample ? (
        <BlogCardPreview sample={sample} dark={state.dark} />
      ) : isFormPreview(entry.id) ? (
        <FormPreview key={entry.id} name={entry.id} library={state} detail={Boolean(detail)} />
      ) : (
        <div
          id={detail && !componentParents.has(entry.id) ? 'comparison' : undefined}
          className="stages"
          ref={root}
          dangerouslySetInnerHTML={{ __html: sample ?? '' }}
        />
      )}
      {detail &&
        ['Dialog', 'DialogTrigger', 'Card', 'CardDetailsTemplate', 'FeaturedCard'].includes(
          entry.id
        ) && <DialogPreview root={root} dark={state.dark} />}
    </div>
  );
}
function Mock({
  entry,
  src,
  width,
  detail,
  interactive = false,
}: {
  entry: Entry;
  src: string;
  width: number;
  detail: boolean;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame?.parentElement) return;
    const host = frame.parentElement;
    const resize = () => {
      const mock = frame.contentDocument?.getElementById('mock');
      const galleryStage = !detail && entry.kind === 'components' ? host.parentElement : null;
      const height =
        (detail || entry.kind === 'components') && mock
          ? Number(mock.dataset.viewport) || mock.offsetHeight
          : width === 390
            ? 844
            : 900;
      const scale = Math.min(
        host.clientWidth / width,
        1,
        galleryStage && height ? galleryStage.clientHeight / height : 1
      );
      frame.style.transform = 'scale(' + scale + ')';
      if (galleryStage)
        frame.style.left = Math.max(0, (host.clientWidth - width * scale) / 2) + 'px';
      frame.height = String(height);
      host.style.height = height * scale + 'px';
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const loaded = () => {
      observer.disconnect();
      observer.observe(host);
      const mock = frame.contentDocument?.getElementById('mock');
      if (mock) {
        observer.observe(mock);
        if (detail && (entry.id === 'Figure' || entry.id === 'Prose')) {
          enableFigureLightbox(mock.ownerDocument);
        }
      }
      resize();
    };
    frame.addEventListener('load', loaded);
    loaded();
    return () => {
      observer.disconnect();
      frame.removeEventListener('load', loaded);
    };
  }, [width, detail, src, entry.kind, entry.id]);
  return (
    <div className="scaled" style={{ maxWidth: width }}>
      <iframe
        ref={ref}
        width={width}
        src={src}
        title={
          entry.id === 'Footer' && interactive
            ? (width === 1200 ? 'Desktop ' : 'Mobile ') + entry.title
            : entry.title + (entry.kind === 'components' ? ' preview' : ' redesign')
        }
        loading={detail && !componentParents.has(entry.id) ? 'eager' : 'lazy'}
        tabIndex={interactive ? undefined : -1}
      />
    </div>
  );
}
export function Preview(props: Props) {
  const { entry: e, state: s, detail = false } = props;
  const root = useRef<HTMLDivElement>(null);
  const mobile = s.device === 'mobile' || e.id === 'menu';
  const width = mobile ? 390 : 1200;
  const mode = comparable(e) ? s.mode : 'new';
  const versions = mode === 'both' ? ['current', 'new'] : [mode];
  const synced =
    detail && e.kind === 'screens' && mode === 'both' && s.params.get('sync') !== 'off';
  useEffect(() => {
    if (!synced || !root.current) return;
    const regions = [...root.current.querySelectorAll<HTMLElement>('.scroll')];
    const expected = new WeakMap<HTMLElement, number>();
    function sync(event: Event) {
      const from = event.target as HTMLElement;
      if (Math.abs((expected.get(from) ?? -10) - from.scrollTop) < 1) return;
      const fraction = from.scrollTop / Math.max(1, from.scrollHeight - from.clientHeight);
      for (const to of regions)
        if (to !== from) {
          to.scrollTop = fraction * (to.scrollHeight - to.clientHeight);
          expected.set(to, to.scrollTop);
        }
    }
    for (const region of regions) region.addEventListener('scroll', sync);
    return () => {
      for (const region of regions) region.removeEventListener('scroll', sync);
    };
  }, [synced, mobile]);
  return (
    <div ref={root} className={'preview ' + (detail ? 'full ' : '') + e.kind} data-mode={mode}>
      {e.kind === 'components' ? (
        <>
          <div className="pair">
            {versions.map(v => (
              <small key={v}>{v === 'current' ? 'Before · illustration' : 'Redesign'}</small>
            ))}
          </div>
          <ComponentPreview key={e.id} {...props} />
          {detail && e.id === 'SelectItemGroup' && mode !== 'current' && <SelectGroupExamples />}
          {detail && e.id === 'SelectItem' && mode !== 'current' && <SelectItemStates />}
          {detail && (
            <div className="pair notes">
              {versions.map(v => (
                <p key={v}>{v === 'current' ? e.before : e.description}</p>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="pair">
          {versions.map(v => {
            const old = v === 'current';
            const label = old ? 'Before' : 'Redesign';
            const query = new URLSearchParams({
              id: e.id,
              device: mobile ? 'mobile' : 'desktop',
              mode: v,
              lang: s.lang,
              format: s.format,
            });
            if (s.dark) query.set('dark', '1');
            const src =
              '/preview/' + (e.kind === 'screens' ? 'screen/' + e.id : 'foundation') + '/?' + query;
            return (
              <div key={v}>
                <small>
                  {label}
                  {e.kind === 'screens' && ' · ' + width + 'px'}
                </small>
                {e.kind === 'screens' ? (
                  <div
                    className="scroll"
                    key={width}
                    tabIndex={detail ? 0 : -1}
                    aria-label={label + ' screen'}
                  >
                    {old ? (
                      <img
                        loading={detail ? 'eager' : 'lazy'}
                        src={'/assets/screen-previews/' + e.id + '-' + width + '.jpg'}
                        width={width}
                        height={mobile ? e.mobile : e.desktop}
                        alt={e.title + ' before'}
                      />
                    ) : (
                      <Mock
                        entry={e}
                        src={src}
                        width={width}
                        detail={detail}
                        interactive={
                          detail && mode === 'new' && ['article', 'thai', 'external'].includes(e.id)
                        }
                      />
                    )}
                  </div>
                ) : detail ? (
                  <iframe className="foundation" title={label + ' ' + e.title} src={src} />
                ) : (
                  <FoundationArt id={e.id} old={old} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
