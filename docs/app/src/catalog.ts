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
  usage?: string;
  source?: string;
  reference?: string;
  before?: string;
  parts?: string[];
  subcomponents?: { id: string; title?: string; source?: string; before: string; after: string }[];
  path?: string;
  previewWidth?: number;
  preview?: string;
  expandParts?: boolean;
  galleryWidth?: number;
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
export const componentRedirects = new Map([
  ['ArticleBody', 'Prose'],
  ['Toc', 'TableOfContents'],
  ['ArticleTagList', 'Tag'],
  ['FooterSocialLink', 'Footer'],
  ['FooterWebringLink', 'Footer'],
  ['Header', 'Navbar'],
  ['MobileMenu', 'Navbar'],
  ['SearchButton', 'Navbar'],
  ['SiteLogo', 'Navbar'],
  ['SearchDialogContent', 'SearchModal'],
  ['SearchHeader', 'SearchModal'],
  ['SearchFilterChips', 'SearchModal'],
  ['SearchSuggestions', 'SearchModal'],
  ['RecentSearches', 'SearchModal'],
  ['SearchFooter', 'SearchModal'],
  ['SearchTagSuggestions', 'SearchModal'],
  ['SearchEmptyState', 'SearchModal'],
  ['SearchSkeleton', 'SearchModal'],
  ['SearchTriggers', 'Navbar'],
  ['DialogCloseButton', 'DialogClose'],
  ['GlassCard', 'BasicCard'],
  ['Panel', 'BasicCard'],
  ['MediaContentCard', 'Card'],
  ['BlogLanguageSwitcher', 'SegmentedControl'],
  ['BlogCover', 'Cover'],
  ['BlogCoverBackground', 'Cover'],
  ['BlogCoverDecorations', 'Cover'],
  ['BlogCardContent', 'BlogCard'],
  ['BlogCardTag', 'BlogCard'],
  ['BlogCardImage', 'BlogCard'],
  ['BlogCardMeta', 'BlogCard'],
  ['BlogCardFooter', 'BlogCard'],
  ['AuthorList', 'PublicationCard'],
  ['PublicationMeta', 'PublicationCard'],
  ['PublicationActions', 'ItemList'],
  ['PublicationDetailsTemplate', 'CardDetailsTemplate'],
  ['CardActions', 'ItemList'],
  ['CardTagList', 'ItemList'],
  ['MeasuredOverflowRow', 'ItemList'],
  ['CardVisualPanel', 'Card'],
  ['CardHeader', 'Card'],
  ['CardTitle', 'Card'],
  ['CardDescription', 'Card'],
  ['CardContent', 'Card'],
  ['CardFooter', 'Card'],
  ['CardKicker', 'Card'],
  ['CardMetaRow', 'Card'],
  ['CardMetaChip', 'Badge'],
  ['CardInfoPanel', 'Card'],
  ['CardDivider', 'Separator'],
  ['GlassButton', 'Button'],
  ['Chip', 'Badge'],
]);
export function alias(id: string) {
  const target = componentRedirects.get(id) ?? id;
  return componentParents.get(target) ?? (target === 'SearchInput' ? 'Input' : target);
}
export const url = (e: Entry) => '/' + e.kind + '/' + (e.kind === 'philosophy' ? e.id : e.id + '/');
export const matches = (e: Entry, q: string) =>
  [
    e.id,
    e.title,
    e.title.replace(/([a-z])([A-Z])/g, '$1 $2'),
    e.category,
    e.kind,
    e.description,
    e.before,
    e.source,
    e.path,
    e.parts?.join(' '),
    e.subcomponents?.flatMap(part => [part.id, part.title]).join(' '),
  ]
    .join(' ')
    .toLowerCase()
    .includes(q.trim().toLowerCase());
export const related = (e: Entry) => {
  if (e.kind === 'components')
    return catalog.filter(screen => screen.parts?.some(id => alias(id) === e.id));

  return catalog
    .filter(x => x.kind === 'components')
    .flatMap(component => {
      const parts = component.subcomponents ?? [];
      return [
        component,
        ...parts.map(({ id, title }) => ({ ...component, id, title: title ?? id })),
      ].filter(item => e.parts?.includes(item.id));
    });
};
