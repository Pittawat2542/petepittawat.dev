import { useEffect, useRef, useState } from 'react';
import { createDetails } from '../../../../src/scripts/listing/details';
import { updateCardPresentation } from '../../../../src/components/ui/cards/cardPresentation';
import './collection-preview.css';

const layouts = ['Standard', 'Featured'];
const designs = ['Direct links', 'Details first'];
const states = ['Rest', 'Hover', 'Focus'];

export function CollectionPreview({ sample, dark }: { sample: string; dark: boolean }) {
  const { before, cards }: { before: string; cards: Record<string, string> } = JSON.parse(sample);
  const kinds = Object.keys(cards);
  const [kind, setKind] = useState(kinds[0] ?? 'Project');
  const [layout, setLayout] = useState('Standard');
  const [design, setDesign] = useState('Direct links');
  const [state, setState] = useState('Rest');
  const [art, setArt] = useState(true);
  // Override the system media query in both the card and its inert dialog template.
  const card = cards[kind]?.replaceAll('(prefers-color-scheme: light)', dark ? 'not all' : 'all');
  const root = useRef<HTMLDivElement>(null);
  const item = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    return createDetails(root.current).dispose;
  }, [kind, dark]);
  useEffect(() => {
    if (item.current) updateCardPresentation(item.current, layout === 'Featured');
  }, [kind, layout, dark]);
  return (
    <div id="comparison" ref={root} className="stages collection-preview">
      <div className="collection-before" dangerouslySetInnerHTML={{ __html: before }} />
      <div className="stage new">
        <div className="collection-controls">
          {kinds.length > 1 && (
            <div className="size-picker" role="group" aria-label="Content">
              {kinds.map(name => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={kind === name}
                  onClick={() => {
                    setKind(name);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          <div className="size-picker" role="group" aria-label="Layout">
            {layouts.map(name => (
              <button
                key={name}
                type="button"
                aria-pressed={layout === name}
                onClick={() => {
                  setLayout(name);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="size-picker" role="group" aria-label="Card design">
            {designs.map(name => (
              <button
                key={name}
                type="button"
                aria-pressed={design === name}
                onClick={() => {
                  setDesign(name);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              checked={art}
              onChange={event => {
                setArt(event.target.checked);
              }}
            />{' '}
            Cover image
          </label>
        </div>
        <div
          className="collection-example"
          data-design={design}
          data-state={state}
          data-cover={art}
          data-layout={layout}
        >
          <div
            key={kind + dark}
            ref={item}
            data-listing-item
            dangerouslySetInnerHTML={{ __html: card ?? '' }}
          />
        </div>
      </div>
      <section className="extra new card-states">
        <h3>Variants and states</h3>
        <table>
          <thead>
            <tr>
              <th>Layout</th>
              {states.map(name => (
                <th key={name}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {layouts.map(variant => (
              <tr key={variant}>
                <th scope="row">{variant}</th>
                {states.map(name => (
                  <td key={name}>
                    <button
                      className="site-button site-button--subtle site-button--sm"
                      type="button"
                      aria-pressed={state === name && layout === variant}
                      aria-label={variant + ' ' + name}
                      onClick={() => {
                        setLayout(variant);
                        setState(name);
                      }}
                    >
                      {name}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <dialog
        data-listing-dialog
        className="static-listing-dialog"
        id="collection-details"
        aria-label="Item details"
      >
        <div data-dialog-content />
      </dialog>
    </div>
  );
}
