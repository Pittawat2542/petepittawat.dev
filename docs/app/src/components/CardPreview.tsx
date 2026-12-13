import { useState, type RefObject } from 'react';
import { ArrowRight } from 'lucide-react';
import Card from '@/components/ui/cards/Card';
import { Button } from '@/components/ui/navigation/Button';
import { Matrix, Picker } from './PreviewControls';

function CardExample({
  variant,
  state,
  fallback,
}: {
  variant: string;
  state?: string;
  fallback: boolean;
}) {
  const shared = { className: 'stack panel', 'data-variant': variant, 'data-state': state };
  if (variant === 'Basic') {
    if (state && state !== 'Rest')
      return <span>{state === 'Hover' ? 'No hover effect' : 'Not focusable'}</span>;
    return (
      <Card {...shared}>
        <div className="title">Current work</div>
        <span>Thai language models</span>
      </Card>
    );
  }
  const details = (
    <Button
      type="button"
      variant="subtle"
      size="sm"
      className="media-card__details"
      data-group-hover
      data-card-details
      aria-haspopup="dialog"
    >
      View details
    </Button>
  );
  if (variant === 'CardDetailsTemplate')
    return (
      <Card {...shared}>
        <div className="cap">Featured project</div>
        <div className="title">Research tools</div>
        {details}
      </Card>
    );
  const featured = variant === 'Featured';
  return (
    <Card
      {...shared}
      {...(featured ? { 'data-hover-group': true } : { as: 'a', href: '/screens/publications/' })}
      featured={featured}
      mediaClassName={!featured && fallback ? 'art card-cover' : 'art'}
      media={
        <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <use href="#vista" />
        </svg>
      }
      bodyClassName="stack card-copy"
    >
      <div className="title">Research tools</div>
      {!state && <small>Open-source guides</small>}
      {featured ? (
        details
      ) : (
        <span className="row spread blue">
          Read more <ArrowRight size={16} />
        </span>
      )}
    </Card>
  );
}

export function CardPreview({
  id,
  before,
  detail,
  root,
}: {
  id: string;
  before: string;
  detail: boolean;
  root: RefObject<HTMLDivElement | null>;
}) {
  const [layout, setLayout] = useState('Vertical');
  const [cover, setCover] = useState('Image');
  const fallback = cover === 'Fallback';
  return (
    <div
      ref={root}
      className={'stages' + (layout === 'Horizontal' ? ' horizontal-cards' : '')}
      id={detail && id === 'Card' ? 'comparison' : undefined}
    >
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: before }} />
      <div className="stage new" inert={!detail} data-card-demo>
        <div className="sample">
          <CardExample
            variant={id === 'Card' ? 'Media' : id.replace(/Card$/, '')}
            fallback={fallback}
          />
        </div>
      </div>
      {detail && id === 'Card' && (
        <div className="extra">
          <section className="state-sheet new card-states">
            <div className="state-heading">
              <h3>Card variants and states</h3>
              <Picker
                label="Card layout"
                options={['Vertical', 'Horizontal']}
                selected={layout}
                change={setLayout}
              />
              <Picker
                label="Media cover"
                options={['Image', 'Fallback']}
                selected={cover}
                change={setCover}
              />
            </div>
            <Matrix rows={['Basic', 'Media', 'Featured']} columns={['Rest', 'Hover', 'Focus']}>
              {(variant, state) => (
                <CardExample variant={variant} state={state} fallback={fallback} />
              )}
            </Matrix>
            <p>Media cards open the publications screen. View details opens a dialog.</p>
          </section>
        </div>
      )}
    </div>
  );
}
