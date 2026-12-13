import { Picker } from './PreviewControls';

const settings: Record<string, Record<string, string[]>> = {
  Prose: {
    Language: ['English', 'ไทย'],
    Viewport: ['Desktop', 'Mobile'],
    Example: ['Article', 'Text', 'Data', 'Media'],
  },
  Callout: {
    Variant: ['Tip', 'Information', 'Warning', 'Note', 'TL;DR'],
    Title: ['Shown', 'Hidden'],
    Icon: ['Shown', 'Hidden'],
  },
  Figure: {
    Caption: ['Shown', 'Hidden'],
    Ratio: ['Natural', '16:9', '4:3', '1:1'],
  },
  Latex: { Placement: ['Display', 'Inline'], Formula: ['Short', 'Long'] },
  TableOfContents: {
    Layout: ['Nested', 'Flat'],
    Section: ['Questions', 'Evaluation', 'Results'],
  },
};

export function ContentControls({
  id,
  values,
  change,
}: {
  id: string;
  values: Record<string, string>;
  change: (name: string, value: string) => void;
}) {
  return (
    <div className="content-controls new">
      {Object.entries(settings[id] ?? {}).map(([name, options]) => {
        if (name === 'Icon' && values.Title === 'Hidden') return null;
        return (
          <div key={name}>
            <strong>{name}</strong>
            <Picker
              label={name}
              options={options}
              selected={values[name] ?? options[0] ?? ''}
              change={value => {
                change(name, value);
              }}
            />
          </div>
        );
      })}
      {id === 'TableOfContents' && <p>Open or close Contents in the preview.</p>}
    </div>
  );
}
