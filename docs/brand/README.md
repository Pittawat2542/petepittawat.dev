# Redesign decisions

## 01 · Browline and Pittawat Blue

Approved on 12 December 2026. This is the starting point for future work on petepittawat.dev.

**Browline** uses the two Ps in PetePittawat. Each P turns 90° clockwise. The stems meet to form the bridge. Use the [transparent mark](./pete-mark.svg) or [square icon](./pete-icon.svg) with the lowercase wordmark `petepittawat.dev` at weight 500.

**Pittawat Blue** is the solid color `#2C61CE` (RGB 44, 97, 206). Use it on the logo tile and as the base of the primary button gradient in both themes. Pair it with white lettering.

| Role            | CSS source                                           | Light   | Dark    |
| --------------- | ---------------------------------------------------- | ------- | ------- |
| Primary         | `--pittawat-blue`                                    | #2C61CE | #2C61CE |
| Brand hover     | `--brand-hover`                                      | #2351AE | #2351AE |
| Links and focus | `--pittawat-blue` / `--brand-link-dark`              | #2C61CE | #9FBBEE |
| Selection       | `--brand-light-selection` / `--brand-dark-selection` | #E9EFFC | #19315F |

The [palette](../../src/styles/brand.css) mixes the primary with white or black in OKLab for interaction states. Text, borders and surfaces retain its hue at lower chroma.

**Motion** starts with one upright P. It splits into two, then both turn clockwise and settle together at the bridge. The [shared spring](../../src/scripts/browline.ts) plays once on hover or keyboard focus and takes 880 ms. The complete glasses are visible at rest, with reduced motion, with motion paused, and without JavaScript.

Run `pnpm generate-favicons` to regenerate browser and app icons from the approved SVGs.

## 02 · Semantic colors

Approved on 12 December 2026 for the light and dark redesign. Use these roles across shared components and screen layouts. Keep everyday controls, navigation and decorative elements in the Pittawat Blue family.

### Redesign color roles

Semantic tokens live in [tokens.css](../../src/styles/tokens.css) and derive from [brand.css](../../src/styles/brand.css). Each fill has a matching text token and measured contrast ratio (at least 4.5:1 for text and 3:1 for status borders).

Primary actions use Pittawat Blue. Secondary actions keep its hue and lightness with half the chroma. Both use a darker variant for hover or pressed states. Actions and status fills use white text (`#FFFFFF`) in both themes. Always include a label with status colors.

| Role              | Fill             | Both themes |
| ----------------- | ---------------- | ----------- |
| Primary           | Pittawat Blue    | #2C61CE     |
| Primary variant   | Deeper Blue      | #2351AE     |
| Secondary         | Soft Blue        | #4D699D     |
| Secondary variant | Deeper Soft Blue | #405784     |
| Error             | Pittawat Red     | #BA2C31     |
| Warning           | Pittawat Amber   | #99560A     |
| Success           | Pittawat Mint    | #127B5F     |
| Info              | Pittawat Blue    | #2C61CE     |

Backgrounds and text share Blue’s hue. The three backgrounds use the same ink within each theme.

| Role                 | Use                          | Light   | Dark    |
| -------------------- | ---------------------------- | ------- | ------- |
| Background           | Page canvas                  | #FFFFFF | #080F1D |
| Secondary background | Inset regions and groups     | #F2F6FD | #18243B |
| Surface              | Panels and controls          | #F7FAFE | #0E1729 |
| Ink                  | Main text on all three       | #142038 | #F4F7FD |
| Body                 | Supporting copy              | #465268 | #CAD6EC |
| Muted                | Captions and metadata        | #5E697E | #A2B2D0 |
| Border               | Dividers and subtle outlines | #DCE2EC | #2A3851 |

Shared components use the same theme tokens from [tokens.css](../../src/styles/tokens.css), with `:root` defaulting to dark and `:root.light` switching to light. Use `--surface-selected` and `--text-selected` for selected rows.

For a [status badge](../../src/components/ui/core/badge.tsx), pair `--text-success` with `--surface-success`, for example. The tint layers the text color at 10% opacity over the canvas. For an opaque fill, pair `--fill-success` with `--text-on-success`. Use `--border-success` for outlines.

| Role      | Light text | Light tint | Dark text | Dark tint |
| --------- | ---------- | ---------- | --------- | --------- |
| Secondary | #4D699D    | #EEF1F6    | #99B8F1   | #121C2D   |
| Error     | #982226    | #F4E8E9    | #F486C0   | #201B2E   |
| Warning   | #784306    | #F1ECE6    | #FFB26F   | #211F25   |
| Success   | #0C6049    | #E6EFEC    | #5BD8AF   | #10232C   |
| Info      | #2351AE    | #E9EDF7    | #9FBBEE   | #172032   |

### Pittawat color series

The named colors start at Pittawat Blue’s OKLCH lightness. Each uses a different hue, with chroma reduced where needed to stay within sRGB. Blue and Red stay fixed as fills. The six colors below also have lighter versions for accent text on navy. Reserve these accents for topics and use the roles above for actions and statuses.

| Accent          | Base token          | Light   | Dark    |
| --------------- | ------------------- | ------- | ------- |
| Pittawat Mint   | `--pittawat-mint`   | #127B5F | #5BD8AF |
| Pittawat Violet | `--pittawat-violet` | #764AC2 | #BEA7FA |
| Pittawat Amber  | `--pittawat-amber`  | #99560A | #FFB26F |
| Pittawat Cyan   | `--pittawat-cyan`   | #107398 | #52C6F9 |
| Pittawat Gold   | `--pittawat-gold`   | #836413 | #F7C85E |
| Pittawat Rose   | `--pittawat-rose`   | #AD2E7A | #F486C0 |

In [tokens.css](../../src/styles/tokens.css), Pittawat Amber maps to `--color-accent-warm`.

## 03 · Typography

Approved on 12 December 2026. Keep the site’s [font families](../../src/styles/tokens.css) for both English and Thai. Set headings in Anuphan, body text and controls in Krub, and introductions in Noto Serif or Noto Serif Thai. Keep Thai letter spacing at its natural width.

Each column shows the font size and unitless line height (`tokens.css` switches below `768px`):

| Role          | Desktop (`>= 768px`) | Mobile (`< 768px`) | Token                   |
| ------------- | -------------------- | ------------------ | ----------------------- |
| Page title    | 60px / 1.16          | 40px / 1.16        | `--type-page-title`     |
| Section title | 32px / 1.16          | 24px / 1.16        | `--type-section-title`  |
| Card title    | 22px / 1.25          | 18px / 1.25        | `--type-card-title`     |
| Lead          | 28px / 1.43          | 21px / 1.43        | `--type-editorial-lead` |
| Article prose | 18px / 1.8 (20px lg) | 16px / 1.68        | `--type-prose`          |
| Body          | 18px / 1.55          | 16px / 1.55        | `--type-body`           |
| Metadata      | 16px / 1.55          | 14px / 1.55        | `--type-meta`           |

## 04 · Spacing

Approved on 12 December 2026. Use the 4px spacing scale in [tokens.css](../../src/styles/tokens.css) for gaps, margins and padding (`--space-0` through `--space-16`, plus half steps). Icons use `--gap-icon` (8px) and action groups use `--gap-actions` (12px).

| Role        | Desktop (`>= 768px`) | Mobile (`< 768px`) |
| ----------- | -------------------- | ------------------ |
| Card inset  | 24px                 | 16px               |
| Row inset   | 24px                 | 20px               |
| Section gap | 56px                 | 32px               |

## 05 · Layout

Approved on 12 December 2026. Align navigation, article covers, summaries, body text, related posts and footer to the same `67rem` column. Place the table of contents beside the column at `101rem` and above and before the article text on smaller screens.

| Role              | Desktop | Mobile |
| ----------------- | ------- | ------ |
| Content           | 1072px  | 350px  |
| Side gutters      | 64px    | 20px   |
| Navigation height | 64px    | 56px   |

## 06 · Corner radius

Approved on 12 December 2026. Use squircle corners on rectangular components (`--radius-control`: 10px, `--radius-card`: 18px, `--radius-dialog`: 22px at default text size). Keep portraits, orbit artwork and dots round. Browsers without CSS squircle support use the same radii with round corners.

Use the Pittawat Blue gradient and 14px backdrop blur on navigation, cards, menus and dialogs. Keep actions, fields and reading backgrounds solid. Reserve shadows for overlays. Use opaque surfaces when blur is unavailable and remove the gradient and blur in reduced transparency and forced colors modes.

## 07 · Iconography

Approved on 12 December 2026. Pair Lucide outline icons with text. Hide decorative icons from assistive technology and give icon-only controls an accessible name.

| Meaning      | Lucide icon   |
| ------------ | ------------- |
| Blog         | BookOpen      |
| Projects     | Boxes         |
| Research     | BrainCircuit  |
| Publications | GraduationCap |
| Talks        | Mic           |
| Search       | Search        |
| Filter       | Filter        |
| Save         | Bookmark      |

## 08 · Button

Approved on 12 December 2026. Use [Button](../../src/components/ui/navigation/Button.tsx) in React and [buttonVariants](../../src/components/ui/navigation/buttonVariants.ts) for Astro markup and dynamically created controls. Keep Button sizing, fills and interaction states in [button.css](../../src/components/ui/navigation/button.css).

- **Primary** (`default`) highlights the main action with white text on the translucent blue gradient.
- **Outline** / **Soft** give secondary actions clear separation.
- **Subtle** keeps frequent tools like Search and Close quiet until hover or focus.

Small, default and large buttons measure 32, 36 and 40px high respectively. A single icon makes the same size square. Give it an accessible name and reserve room for the 44px pointer target.

## 09 · Badge

Approved on 12 December 2026. Use [Badge](../../src/components/ui/core/badge.tsx) for static metadata, counts and statuses. Subtle is the default. Primary adds emphasis and Outline adds an edge. Pair success, warning and error tones with descriptive text. Keep navigation and actions in links and buttons.

## 10 · Tooltip

Approved on 12 December 2026. Use [Tooltip](../../src/components/ui/core/tooltip.tsx) for supplementary hints on hover and keyboard focus. Give the trigger its own accessible name. Escape dismisses the hint.

## 11 · Separator

Approved on 12 December 2026. Use [Separator](../../src/components/ui/core/separator.tsx) between groups. Use a horizontal rule in a stack and a vertical rule in a row. Keep it decorative unless the boundary conveys meaning.

## 12 · BrandIcon

Approved on 12 December 2026. Use [BrandIcon](../../src/components/ui/icons/BrandIcon.tsx) for brand marks. Small, default and large marks measure 16, 24 and 32px. Optional tiles measure 32, 44 and 56px. Hide marks beside visible labels from assistive technology and name standalone marks.

## 13 · Input

Approved on 12 December 2026. Use [Input](../../src/components/ui/forms/input.tsx) for text and search, with optional leading or trailing icons. In tag search, a leading `#` changes the search icon to a tag. Hide the placeholder on focus. Hover brightens the translucent fill and shares one border with focus.

## 14 · Select

Approved on 12 December 2026. Compose [Select](../../src/components/ui/forms/select.tsx) with `SelectItem` for single and multiple choice menus (archive filters, topic sort, and search type filters). Keep focus on the trigger when opening. Use a checkmark for single selection and squircles for multiple selection. Join adjacent selected backgrounds and round only the outer corners.

## 15 · Archive

Approved on 13 December 2026. Use [Archive](../../src/components/listing/Archive.astro) for posts, topic pages, projects, publications and talks. In the default newest-first view, feature the latest item above a two-column grid. Give filtered matches equal space. Keep topic search in place as selected filters wrap above the results. Preserve selections when readers hide the sidebar.

## 16 · ArchiveToolbar

Approved on 13 December 2026. Use the Search First layout in [ArchiveToolbar](../../src/components/listing/ArchiveToolbar.tsx). Place the live count to the right of search and align the filter toggle with the sidebar. Use a minimal badge for the number of active filters. Search every topic, make the entire All topics row tappable and allow multiple topics and years. Reveal alternate language and sort choices on hover or keyboard focus. Show both choices on small screens and touch devices.

## 17 · SearchModal

Approved on 13 December 2026. Use Compact in [SearchModal](../../src/components/search/SearchModal.tsx). Pair the 46px search field with a Filters menu that shows match counts by type. Show the number of selected types on the trigger. Keep the type icon, highlighted title and metadata together in each row. Use the arrow keys to move and Enter to open the active result. Type `#` to search by topic.

## 18 · Content and MDX

Approved on 13 December 2026. Start with [Prose](../../src/components/content/Prose.astro) for article text. Use Anuphan for headings and Krub for paragraphs. Keep links underlined and mark quotations with a blue rule. Use subtle table headers, thin row separators and right alignment for numeric columns. Give code samples a language badge and a copy button.

Use the TL;DR variant of [Callout](../../src/components/content/Callout.tsx) for the article excerpt. Its violet summary icon and soft gradient distinguish it from information, tips, warnings and notes. Pair blue, green, amber and neutral tints with the matching icon when a title is present. Keep [Figure](../../src/components/mdx/Figure.astro) images in their natural proportions with a centered caption. Use [Latex](../../src/components/content/Latex.astro) inline or on a separate line and let long equations scroll within the column.

Use [Toc](../../src/components/layout/blog/Toc.astro) to show readers where they are. Indent subsections, highlight the current heading and keep the section count visible when the list is collapsed.

## 19 · SectionHeader

Approved on 14 December 2026. Use Contents (`HomeSection`) for shared section headers. Vertically center the section’s Lucide icon, Anuphan heading, blue dotted line and optional action directly on the page without an enclosing card. Use the default-size Subtle button for links with a 3px hover arrow shift on fine pointers.

## 20 · SocialLinks

Approved on 14 December 2026. Pair each brand icon with its visible profile name on a compact card with a distinct tinted gradient in [ContactSection](../../src/components/sections/ContactSection.astro). Keep all profiles in one row when they fit and wrap cleanly on narrower screens.

## 21 · HeroPortrait

Approved on 14 December 2026. Use the refined Orbit HD design for the homepage portrait. Frame the circular photo with muted blue and violet rings, a soft glow and a sparse star field. Activating the portrait toggles the Browline logo over Pete’s glasses; the star cycles palettes and the planet toggles a miniature rocket. Provide a pause control (`data-motion-paused`) and keep static visuals with reduced motion.

## 22 · HeroIntroduction and responsive hero

Approved on 14 December 2026. Lead with “Hi, I’m Pete” and a hand-drawn underline beneath Pete, followed by Pittawat Taveekitworachai, the PhD role at NTU Singapore, and muted links for [NAIL](https://ntu-nail.github.io/people/) and [AARG](https://agents-lab.org/people/). Highlight “reason better” and “same amount of compute?” in Pittawat Blue, pairing **Solve** and **Explore** paths below.

## 23 · SelectedWork

Approved on 14 December 2026. Feature Typhoon T1 in a full-width card beside its cover and links to the model and paper, followed by Prior Prompt Engineering (EMNLP 2025) and Themis in two open columns.

## 24 · ResearchInterests

Approved on 14 December 2026. Keep three equal cards in one row on wide screens (Behavior shaping, Test-time scaling, Evaluation) with muted conceptual diagrams above each topic and question; stack three compact horizontal cards at `580px` or less.

## 25 · RecentActivity

Approved on 14 December 2026. Show the three most recent dated updates beside a vertical icon timeline, followed by a dashed More activity card that reveals Blogs, Projects, Publications and Talks links on hover/focus (always visible on touch/narrow viewports).

## 26 · LatestWriting

Approved on 14 December 2026. Show the newest post in a standard [BlogCard](../../src/components/ui/cards/BlogCard.tsx) alongside two compact cards, respecting the homepage language preference.

## 27 · Homepage composition & utility footer

Approved on 14 December 2026. Homepage section order (EN `/` and TH `/th/`): Hero → Research interests → Selected work → Latest writing → Recent activity → Get in touch. Use the compact utility [Footer](../../src/components/layout/core/Footer.astro) across every page with Browline mark, copyright, Thai Webring, and Back to top. Render decorative Summit layers without client scripts and hide them in forced colors, reduced transparency, and print.

## 28 · Orbit articles

Approved on 14 December 2026. Pair the article hero illustration and language selector above the title, give TL;DR and Contents the full `67rem` column, keep article prose within `45rem`, and show the sticky reading bar after Contents scrolls past. Suggest up to 3 related posts (one standard + two compact cards), prioritizing next-in-series and editorial picks.

## 29 · About page

Approved on 14 December 2026. Four sections in order: [AboutHero](../../src/components/pages/about/AboutHero.astro) (Skyline with Thailand, Japan, Singapore), [AboutMotivation](../../src/components/pages/about/AboutMotivation.astro) (Orrery: Deepen, Discover, Distribute), [AboutJourney](../../src/components/pages/about/AboutJourney.astro) (four-chapter Comet path), and [AboutPersonal](../../src/components/pages/about/AboutPersonal.astro) (Moonwalk interlude + _eudaimonia_). Respect reduced motion and `data-motion-paused`.

## 30 · Academic service

Approved on 14 December 2026. Use the expedition badge wall in [AcademicServices](../../src/components/sections/AcademicServices.astro): round patches for conferences/workshops, octagons for journals, stacked ACL ARR cycles per year, silver reflections reserved for area chairs, and horizontal drag / arrow-key rotation.

## 31 · Homepage sharing image

Approved on 15 December 2026. Use Neural Sky with the processor constellation above the observatory landscape (`src/assets/og/home.svg`), with a 35% navy (`#010519`) overlay behind the centered Browline icon, wordmark, tagline and author.
