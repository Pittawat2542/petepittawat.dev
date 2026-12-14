import { Matrix, Picker, title } from './PreviewControls';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, Copy, Download, ExternalLink, Search } from 'lucide-react';
import { siGithub, siGooglescholar, siOrcid } from 'simple-icons';
import { Button } from '@/components/ui/navigation/Button';
import { Badge } from '@/components/ui/core/badge';
import { Separator } from '@/components/ui/core/separator';
import { Tooltip } from '@/components/ui/core/tooltip';
import { ItemList } from '@/components/ui/core/ItemList';
import { setItemHidden } from '@/components/ui/core/itemOverflow';
import BrandIcon from '@/components/ui/icons/BrandIcon';

const sizes = { Small: 'sm', Default: 'default', Large: 'lg' } as const;
const variants = { Primary: 'default', Soft: 'soft', Subtle: 'subtle' } as const;
const tones = { neutral: 'Research', success: 'Published', warning: 'Draft', error: 'Failed' };
const sides = ['top', 'left', 'right', 'bottom'] as const;
const icons = { Small: siGithub, Default: siOrcid, Large: siGooglescholar };
function keys<T extends object>(values: T) {
  return Object.keys(values) as Array<keyof T & string>;
}

function List({
  items,
  placement,
}: {
  items: ReactNode[];
  placement: 'wrap' | 'inline' | 'pinned';
}) {
  if (placement === 'wrap') return <ItemList className="item-list-demo">{items}</ItemList>;
  // Reserve the full expanded capacity so collapsing can animate each departing item.
  return (
    <ItemList
      className={'item-list-demo ' + placement}
      maxVisible={items.length - 1}
      featuredMaxVisible={items.length}
      overflowPlacement={placement}
      renderOverflow={count => (
        <Button
          type="button"
          size="sm"
          variant="subtle"
          aria-expanded="false"
          onClick={event => {
            const toggle = event.currentTarget;
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            const children = toggle
              .closest('.item-list-demo')
              ?.querySelectorAll<HTMLElement>('[data-card-overflow-item]');
            if (!children) return;
            for (const child of Array.from(children).slice(-count))
              setItemHidden(child, expanded, event.detail > 0);
            toggle.setAttribute('aria-expanded', String(!expanded));
            toggle.textContent = expanded ? '+' + count + ' more' : 'Show less';
          }}
        >
          +{count} more
        </Button>
      )}
    >
      {items}
    </ItemList>
  );
}

function ButtonExamples() {
  return (
    <section className="button-examples">
      <h3>Homepage actions</h3>
      <div className="examples-row">
        <Button href="/screens/publications/">View publications</Button>
        <Button href="/screens/about/" variant="subtle">
          About me
        </Button>
        <Button href="/screens/blog/" variant="subtle">
          Browse all essays <ArrowRight size={16} />
        </Button>
      </div>
      <h3>Button sizes</h3>
      <div className="examples-row">
        {keys(sizes).map(size => (
          <div className="examples-row" key={size}>
            <Button size={sizes[size]} asChild>
              <span>{size}</span>
            </Button>
            <Button size={sizes[size]} asChild>
              <span role="img" aria-label="Search">
                <Search size={16} />
              </span>
            </Button>
          </div>
        ))}
      </div>
      <p>
        Use the same size for a label or a single icon. Give icon-only buttons an accessible name,
        such as <code>aria-label="Search"</code>.
      </p>
      <h3>Links and states</h3>
      <div className="examples-row">
        <Button asChild>
          <span>
            <Download size={16} /> CV · PDF · 2 MB
          </span>
        </Button>
        <Button variant="subtle" asChild>
          <span>
            External <ExternalLink size={16} />
          </span>
        </Button>
        <Button variant="subtle" asChild>
          <span>
            Continue <ArrowRight size={16} />
          </span>
        </Button>
        <Button disabled>Disabled</Button>
      </div>
    </section>
  );
}

export function CorePreview({
  id,
  before,
  dark,
  detail,
}: {
  id: string;
  before: string;
  dark: boolean;
  detail: boolean;
}) {
  const [size, setSize] = useState<keyof typeof sizes>('Default');
  const [icon, setIcon] = useState(false);
  const [transparency, setTransparency] = useState<number>();
  const opacity = transparency ?? (dark ? 36 : 80);
  const [side, setSide] = useState<(typeof sides)[number]>('top');
  let stage, controls, matrix, heading, note;
  switch (id) {
    case 'Button':
      stage = (
        <div className="button-set">
          {keys(variants).map(name => (
            <Button key={name} variant={variants[name]} asChild>
              <span>{name}</span>
            </Button>
          ))}
        </div>
      );
      heading = 'Button states · Approved';
      controls = (
        <>
          <label className="icon-toggle">
            <input
              type="checkbox"
              checked={icon}
              onChange={e => {
                setIcon(e.target.checked);
              }}
            />
            Icon only
          </label>
          <Picker label="Button size" options={keys(sizes)} selected={size} change={setSize} />
        </>
      );
      matrix = (
        <Matrix rows={keys(variants)} columns={['rest', 'hover', 'focus', 'pressed', 'disabled']}>
          {(name, state) => (
            <Button
              size={sizes[size]}
              variant={variants[name]}
              disabled={state === 'disabled'}
              data-preview={state}
              tabIndex={-1}
              aria-label={icon ? 'Search' : undefined}
            >
              {icon ? <Search size={16} /> : 'Save'}
            </Button>
          )}
        </Matrix>
      );
      note =
        'Hover lifts the button. In dark mode, the glass brightens on hover and again on press. Keyboard focus adds a blue ring.';
      break;
    case 'Badge':
      stage = (
        <div className="badge-set">
          <div className="row">
            {(['primary', 'subtle', 'outline', 'minimal'] as const).map(value => (
              <Badge variant={value} key={value}>
                {title(value)}
              </Badge>
            ))}
          </div>
          <div className="row">
            {keys(tones)
              .slice(1)
              .map(tone => (
                <Badge key={tone} tone={tone}>
                  {tones[tone]}
                </Badge>
              ))}
          </div>
        </div>
      );
      heading = 'Badge variants and tones · Approved';
      matrix = (
        <Matrix rows={['primary', 'subtle', 'outline', 'minimal'] as const} columns={keys(tones)}>
          {(variant, tone) => (
            <Badge variant={variant} tone={tone}>
              {tones[tone]}
            </Badge>
          )}
        </Matrix>
      );
      note = 'Badges are static labels. Subtle with a neutral tone is the default.';
      break;
    case 'BrandIcon':
      stage = (
        <div className="brand-set">
          {keys(sizes).map(name => (
            <div key={name} className="stack center">
              <BrandIcon tile icon={icons[name]} size={sizes[name]} />
              {name}
            </div>
          ))}
        </div>
      );
      heading = 'Brand icon sizes · Approved';
      matrix = (
        <Matrix rows={['Plain', 'Tile']} columns={keys(sizes)}>
          {(surface, name) => (
            <BrandIcon icon={siGithub} size={sizes[name]} tile={surface === 'Tile'} />
          )}
        </Matrix>
      );
      note =
        'Small, default and large marks measure 16, 24 and 32px. Tiles measure 32, 44 and 56px.';
      break;
    case 'Separator':
      stage = (
        <div className="separator-set">
          <div className="row">
            <Separator />
            Horizontal
            <Separator />
          </div>
          <div className="row">
            Before
            <Separator orientation="vertical" className="vertical" decorative={false} />
            After
          </div>
        </div>
      );
      heading = 'Separator treatments · Approved';
      matrix = (
        <Matrix
          rows={['horizontal', 'vertical'] as const}
          columns={['Decorative', 'Semantic', 'Labeled']}
        >
          {(orientation, kind) => {
            const rule = (
              <Separator
                orientation={orientation}
                className={orientation}
                decorative={kind !== 'Semantic'}
              />
            );
            return kind === 'Labeled' ? (
              <div className={orientation === 'vertical' ? 'stack center' : 'row'}>
                {rule}or{rule}
              </div>
            ) : (
              rule
            );
          }}
        </Matrix>
      );
      note = 'Semantic separators announce a boundary. A label sits between two decorative rules.';
      break;
    case 'Tooltip':
      stage = (
        <Tooltip side={side} content="Copy link">
          <Button aria-label="Preview tooltip" variant="subtle">
            <Copy size={18} />
          </Button>
        </Tooltip>
      );
      heading = 'Tooltip states · Approved';
      controls = (
        <Picker label="Tooltip placement" options={sides} selected={side} change={setSide} />
      );
      matrix = (
        <Matrix rows={sides} columns={['Closed', 'Hover', 'Focus', 'Escape']}>
          {(placement, state) => {
            const hint = (state === 'Hover' || state === 'Focus') && (
              <span className={'site-tip ' + placement}>Copy</span>
            );
            const first = placement === 'top' || placement === 'left';
            return (
              <div className="tip-map">
                {first && hint}
                <Button
                  variant="subtle"
                  tabIndex={-1}
                  aria-label="Copy"
                  data-preview={state === 'Escape' ? 'focus' : state.toLowerCase()}
                >
                  <Copy size={16} />
                </Button>
                {!first && hint}
              </div>
            );
          }}
        </Matrix>
      );
      note = 'Hover or focus opens the hint. Escape dismisses it while focus stays on the trigger.';
      break;
    case 'ItemList':
      stage = (
        <List
          placement="pinned"
          items={[
            <Badge key="ai">AI</Badge>,
            <a key="publications" className="blue" href="/screens/publications/">
              Publications
            </a>,
            <Badge key="models">Models</Badge>,
            <Badge key="data">Data</Badge>,
            <a key="projects" className="blue" href="/screens/projects/">
              Projects
            </a>,
          ]}
        />
      );
      heading = 'Item list variants';
      matrix = (
        <Matrix rows={['wrap', 'inline', 'pinned'] as const} columns={['Badges', 'Resources']}>
          {(placement, type) => (
            <List
              placement={placement}
              items={
                type === 'Badges'
                  ? ['AI', 'NLP', 'Data', 'Tools'].map(label => <Badge key={label}>{label}</Badge>)
                  : ['Projects', 'Publications', 'Talks'].map(label => (
                      <Button
                        key={label}
                        href={'/screens/' + label.toLowerCase() + '/'}
                        size="sm"
                        variant="subtle"
                      >
                        {label}
                      </Button>
                    ))
              }
            />
          )}
        </Matrix>
      );
      note =
        'Try +2 more to reveal the hidden items. In cards, the same button opens the details dialog.';
      break;
  }
  return (
    <div
      className="stages"
      id={detail ? 'comparison' : undefined}
      style={{ '--preview-transparency': opacity + '%' } as CSSProperties}
    >
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: before }} />
      <div className="stage new" inert={!detail}>
        <div className="sample variants">{stage}</div>
      </div>
      {detail && id === 'Button' && (
        <label className="glass-control">
          Primary transparency
          <input
            type="range"
            min="0"
            max="100"
            value={opacity}
            aria-label="Primary button transparency"
            aria-valuetext={opacity + '%'}
            style={{ '--progress': opacity + '%' } as CSSProperties}
            onChange={e => {
              setTransparency(e.target.valueAsNumber);
            }}
          />
          <output>{opacity}%</output>
        </label>
      )}
      {detail && (
        <div className="extra">
          <section className={'state-sheet new' + (id === 'ItemList' ? ' item-states' : '')}>
            <div className="state-heading">
              <h3>{heading}</h3>
              {controls}
            </div>
            {matrix}
            <p>{note}</p>
          </section>
          {id === 'Button' && <ButtonExamples />}
        </div>
      )}
    </div>
  );
}
