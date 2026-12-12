import components from './components/catalog.json';
import { screens } from './screens/catalog';

export const collections = {
  philosophy: 'Philosophy',
  foundations: 'Foundations',
  components: 'Components',
  screens: 'Screens',
};
export type Collection = keyof typeof collections;
export const keys = Object.keys(collections) as Collection[];
export const foundations = [
  ['logo', 'Browline', 'Identity', 'The two-P mark, construction and downloads'],
  ['colors', 'Colors', 'Identity', 'Semantic roles, contrast and the Pittawat palette'],
  ['typography', 'Typography', 'Identity', 'English and Thai type scales'],
  ['spacing', 'Spacing', 'Structure', 'Spacing steps, padding and margins'],
  ['layout', 'Layout', 'Structure', 'Reading width, gutters and breakpoints'],
  ['shape', 'Shape', 'Structure', 'Corners, surfaces and elevation'],
  ['icons', 'Icons', 'Identity', 'Lucide symbols and usage'],
  ['interaction', 'Interaction', 'Behavior', 'Buttons, filters, focus and feedback'],
  ['motion', 'Motion', 'Behavior', 'Springs, timing and reduced motion'],
] as const;
export type Entry = {
  kind: Collection;
  id: string;
  title: string;
  category: string;
  description: string;
  source?: string;
  reference?: string;
  before?: string;
  parts?: string[];
  subcomponents?: { id: string; before: string; after: string }[];
  path?: string;
  desktop?: number;
  mobile?: number;
};
export const catalog: Entry[] = [
  ...foundations.map(([id, title, category, description]) => ({
    kind: 'foundations' as const,
    id,
    title,
    category,
    description,
  })),
  ...components.map(({ after, ...data }) => ({
    ...data,
    description: after,
    kind: 'components' as const,
  })),
  ...screens.map(({ name, summary, ...data }) => ({
    ...data,
    kind: 'screens' as const,
    title: name,
    description: summary,
  })),
];
export const componentParents = new Map(
  components.flatMap(c => c.subcomponents?.map(part => [part.id, c.id] as const) ?? [])
);
export const alias = (id: string) =>
  componentParents.get(id) ??
  (id === 'SearchInput' ? 'Input' : id === 'GlassButton' ? 'Button' : id === 'Chip' ? 'Badge' : id);
export const url = (e: Entry) => '/' + e.kind + '/' + (e.kind === 'philosophy' ? e.id : e.id + '/');
export const matches = (e: Entry, q: string) =>
  [
    e.title,
    e.title.replace(/([a-z])([A-Z])/g, '$1 $2'),
    e.category,
    e.kind,
    e.description,
    e.before,
    e.source,
    e.path,
    e.parts?.join(' '),
    e.subcomponents?.map(part => part.id).join(' '),
  ]
    .join(' ')
    .toLowerCase()
    .includes(q.trim().toLowerCase());
export const related = (e: Entry) =>
  catalog.filter(x =>
    e.kind === 'components'
      ? x.parts?.includes(e.id)
      : x.kind === 'components' && e.parts?.includes(x.id)
  );
