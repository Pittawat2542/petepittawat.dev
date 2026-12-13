import type { Library } from '../state';

const examples = [
  ['initial', 'Initial'],
  ['history', 'With history'],
  ['results', 'Results'],
  ['filtered', 'Filtered'],
  ['tags', 'Tag search'],
  ['empty', 'No matches'],
  ['loading', 'Loading'],
  ['error', 'Error'],
] as const;

export function SearchPreview({ sample, state }: { sample: string; state: Library }) {
  const example = examples.find(([id]) => id === state.params.get('example'))?.[0] ?? 'initial';
  const query = new URLSearchParams({ theme: state.dark ? 'dark' : 'light', example });
  return (
    <div id="comparison" className="stages search-preview">
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: sample.split('<div class="stage new"')[0] }}
      />
      <div className="stage new">
        <div role="group" aria-label="Search state">
          {examples.map(([id, label]) => (
            <button
              key={id}
              aria-pressed={example === id}
              onClick={() => {
                state.update('example', id);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <iframe title="Interactive site search" key={example} src={'/preview/search/?' + query} />
      </div>
    </div>
  );
}
