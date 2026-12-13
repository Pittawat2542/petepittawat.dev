# Design Philosophy

This site is the public front‑door for Pittawat Taveekitworachai’s work. Every experience choice should reinforce clarity, responsiveness, and a sense of craft. The following principles calibrate future changes, whether we are tuning existing flows or designing new surfaces.

## Pinned decisions

[01 · Browline and Pittawat Blue](/philosophy/decisions/) was approved on 12 December 2026. Use the [two-P glasses](/foundations/logo/) and solid `#2C61CE` for this site.

[02 · Semantic colors](/philosophy/decisions/#02--semantic-colors) was approved on 12 December 2026 for both redesign themes. Use Pittawat Blue as the base for primary actions. The [approved palette](/foundations/colors/) pairs each fill with its text color and defines status colors, surfaces, borders and topic accents.

[03 · Typography](/philosophy/decisions/#03--typography) was approved on 12 December 2026. Use Anuphan, Krub and the Noto Serif families with the [Redesign sizes and line heights](/foundations/typography/) for English and Thai.

[04 · Spacing](/philosophy/decisions/#04--spacing) and [05 · Layout](/philosophy/decisions/#05--layout) were approved on 12 December 2026. Use the 4px scale and share the page column across navigation, main content and footer.

[06 · Corner radius](/philosophy/decisions/#06--corner-radius) and [07 · Iconography](/philosophy/decisions/#07--iconography) were approved on 12 December 2026. Use squircle corners on rectangular components and Lucide outlines for interface icons.

[08 · Button](/philosophy/decisions/#08--button) was approved on 12 December 2026. Use the [shared Button](/components/Button/) for actions across the site, including links styled as buttons.

[09 · Badge](/philosophy/decisions/#09--badge), [10 · Tooltip](/philosophy/decisions/#10--tooltip), [11 · Separator](/philosophy/decisions/#11--separator) and [12 · BrandIcon](/philosophy/decisions/#12--brandicon) were approved on 12 December 2026. Use these shared components for static labels, supplementary hints, group boundaries and brand marks across the site.

[13 · Input](/philosophy/decisions/#13--input), [14 · Textarea](/philosophy/decisions/#14--textarea), [15 · Label](/philosophy/decisions/#15--label) and [16 · Switch](/philosophy/decisions/#16--switch) were approved on 12 December 2026. Use the shared form controls for text entry, search, field labels and binary settings.

[19 · Archive](/philosophy/decisions/#19--archive) and [20 · ArchiveToolbar](/philosophy/decisions/#20--archivetoolbar) were approved on 13 December 2026. Use Search First across the archives. Keep the match count beside search and the topic list steady as readers refine results.

[21 · Footer](/philosophy/decisions/#21--footer) was approved on 13 December 2026. Group profile links by purpose and keep their names visible on phones.

[22 · SearchModal](/philosophy/decisions/#22--searchmodal) was approved on 13 December 2026. Use Compact for site search. Keep type filters in a menu and show the title and metadata in each result.

[23 · Content and MDX](/philosophy/decisions/#23--content-and-mdx) was approved on 13 December 2026. Use the shared reading styles for English and Thai. Keep tables, code and equations readable in both themes.

## 1. Purposeful Storytelling

- **Primary focus**: highlight impact and curiosity through case studies, writing, and speaking engagements. Every page should quickly answer “What does Pete do now and why does it matter?”
- **Progressive disclosure**: lead with high‑level positioning, then invite the reader deeper via sections and related content. Complex timelines and long form writing should be skimmable before they are immersive.

## 2. Calm, Confident Aesthetics

- **Dark editorial surfaces**: use an ink navy canvas, subtly tinted panels, fine dividers, and blue accents. Use the blue gradient and backdrop blur on navigation, cards, menus and dialogs. Reserve shadows for overlays. The [homepage](/screens/home/) portrait, galaxy, and orbit form the signature illustration, with restrained glow and motion.
- **Depth** comes from Pittawat Blue. Blur a single gradient behind the portrait so the orbit and stars stay sharp. Let a soft tint fade away below landing page introductions. Keep article backgrounds solid and use an opaque header when visitors prefer reduced transparency.
- **Typography first**: writing is the core product. Favor generous line heights, controlled measure, and high contrast. Decorative elements must never distract from the text.
- **Ambient motion**: animations signal state change and delight without demanding attention. Respect `prefers-reduced-motion` and avoid gratuitous effects.

## 3. Fast by Default

- **Static first**: ship a static Astro build backed by lightweight islands only where interaction is essential (search, explorers). Avoid global client bundles.
- **Instant perception**: prefetch high intent routes, lazy-load heavy assets, and keep the LCP element (hero) predictable.
- **Resilient degradations**: the experience must remain legible and navigable with JavaScript disabled. Critical information should never hide behind client-only logic.

## 4. Guided Exploration

- **Search as command palette**: the modal is a fast lane to reach any artifact. Filtering and keyboard support need to feel as responsive as native tooling.
- **Contextual anchors**: when routing to deep links (projects, publications, talks), auto-focus the target and communicate the surrounding context.
- **Related pathways**: writing should surface adjacent projects, talks, or series to encourage exploration without dead-ends.

## 5. Maintainable Systems

- **Composable primitives**: shared hooks (filters, infinite lists, hash syncing) keep explorers consistent and shrink component complexity.
- **Design tokens**: favor centralized colors, spacing, and shadows. Hard-coded values should be rare and defensible.
- **Document intent**: significant affordances—search behavior, header states, content architecture—belong in docs so future contributors know the “why,” not only the “how.”

## 6. Inclusivity & Accessibility

- **Keyboard parity**: every interactive element must be reachable and usable without a pointer. Visible focus styles are non-negotiable.
- **Assistive clarity**: aria labels, semantic headings, and consistent landmarks give screen reader users a coherent map.
- **Localized empathy**: respect locale differences (dates, units) and provide fallbacks for users with constrained bandwidth or data saver enabled.

## 7. Continuous Iteration

- **Measure sentiment**: qualitative feedback from peers and audiences informs which stories resonate. Analytics can validate, but conversations decide priorities.
- **Ship in layers**: each iteration should stand alone, but anticipate the next step—architecture for about pages, highlight reels, or new content types should scale without rewrites.
- **Retain the human voice**: even as the system grows, maintain writing that feels personal, curious, and generous.

---

This philosophy is a living artifact. Revisit it whenever we introduce a new surface or notice tension between user needs and implementation reality. The goal is a site that feels crafted, fast, and unmistakably Pete.

## Shared visual system

- `src/styles/brand.css` derives colors from Pittawat Blue. `src/styles/tokens.css` owns semantic surfaces, typography, spacing, shape, focus and motion. Tailwind and legacy aliases derive from these tokens.
- Use Anuphan for headings, Krub for body text and controls, and Noto Serif / Noto Serif Thai for editorial introductions. Use semantic `--type-*` sizes, including fluid page and article titles. Article code/math may scale in `em` with its prose; fixed artwork keeps its own canvas typography.
- Page content, including article covers, summaries, body text and related posts, shares a 67rem maximum width and responsive gutters. Use `page-stack` between page regions and `page-section` between homepage sections.
- Controls use 10px squircle corners, cards and menus 18px, dialogs 22px. Standalone buttons and icon controls have a minimum 44px target; inline text links and noninteractive metadata retain natural dimensions.
- Selected controls use a blue-tinted surface and border. Keyboard focus uses a separate blue ring. Ordinary content cards have no elevation or lift; actionable arrows may shift slightly.
- Use the default spring (240ms) for movement, settle (150ms) for color and exits, and accent (360ms) for occasional brand gestures. Focus and reading progress follow input immediately. See the [motion catalog](/foundations/motion/). The signature illustration may use slower orbital motion; reduced-motion mode retains its complete static composition and accessible labels.
- Preserve the bilingual reading experience, static HTML, deferred search, on-demand Radix dialogs and build performance budgets when refining the design.
