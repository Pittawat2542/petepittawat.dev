# Redesign decisions

## 01 · Browline and Pittawat Blue

Approved on 12 December 2026. This is the starting point for future work on petepittawat.dev.

**Browline** uses the two Ps in PetePittawat. Each P turns 90° clockwise. The stems meet to form the bridge. Use the [transparent mark](/assets/brand/pete-mark.svg) or [square icon](/assets/brand/pete-icon.svg) with the lowercase wordmark `petepittawat.dev` at weight 500.

**Pittawat Blue** is the solid color `#2C61CE` (RGB 44, 97, 206), previously called Light Mix. Use it on the logo tile and as the base of the primary button gradient in both themes. Pair it with white lettering.

| Role            | CSS source                                           | Light   | Dark    |
| --------------- | ---------------------------------------------------- | ------- | ------- |
| Primary         | `--pittawat-blue`                                    | #2C61CE | #2C61CE |
| Brand hover     | `--brand-hover`                                      | #2351AE | #2351AE |
| Links and focus | `--pittawat-blue` / `--brand-link-dark`              | #2C61CE | #9FBBEE |
| Selection       | `--brand-light-selection` / `--brand-dark-selection` | #E9EFFC | #19315F |

The [palette](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/styles/brand.css) mixes the primary with white or black in OKLab for interaction states. Text, borders and surfaces retain its hue at lower chroma.

**Motion** starts with one upright P. It splits into two, then both turn clockwise and settle together at the bridge. The [shared spring](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/scripts/browline.js) plays once on hover or keyboard focus and takes 880 ms. The complete glasses are visible at rest, with reduced motion and without JavaScript.

Run `pnpm generate-favicons` to regenerate browser and app icons from the approved SVGs. The [original screen captures](/screens/) and [previous design notes](https://github.com/Pittawat2542/petepittawat.dev/blob/5e544a93ef9eba87d9d67643e84f32c63bbf6f81/docs/petepittawat.md) document the site before this decision.

## 02 · Semantic colors

Approved on 12 December 2026 for the light and dark redesign. Use these roles across shared components and screen layouts. Keep everyday controls, navigation and decorative elements in the Pittawat Blue family.

### Redesign color roles

Choose a role in the [design system](/foundations/colors/). Each fill has a matching text color and a measured contrast ratio. In the CSS export, pair `--ds-secondary` with `--ds-on-secondary`, for example.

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

The [shared components](/components/Button/) and [screen layouts](/screens/home/?mode=new) both use the [preview palette](/assets/brand/palette.css). Selected rows and filters use `--brand-selection` with `--brand-on-selection`.

For a [status badge](/components/Badge/), pair the role’s text and tint tokens, such as `--success-text` and `--success-wash`. The tint mixes 9% of the text color into the page background. The redesign CSS export includes these pairs with the `--ds-` prefix.

| Role      | Light text | Light tint | Dark text | Dark tint |
| --------- | ---------- | ---------- | --------- | --------- |
| Secondary | #4D699D    | #EEF1F6    | #99B8F1   | #121C2D   |
| Error     | #BA2C31    | #FCEDEB    | #F89A93   | #1A1A27   |
| Warning   | #99560A    | #F6EFEA    | #FFB26F   | #1A1C25   |
| Success   | #127B5F    | #EBF3F0    | #5BD8AF   | #0F1E29   |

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

The [preview palette](/assets/brand/palette.css) maps the shared [brand colors](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/styles/brand.css) to each theme. The Current view reads the site’s [tokens.css](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/styles/tokens.css), where Pittawat Amber maps to `--color-accent-warm`.

## 03 · Typography

Approved on 12 December 2026. Keep the site’s [font families](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/styles/tokens.css) and use the [Redesign type scale](/foundations/typography/) for both English and Thai. Set headings in Anuphan, body text and controls in Krub, and introductions in Noto Serif or Noto Serif Thai. Keep Thai letter spacing at its natural width.

Each column shows the font size and unitless line height at the selected frame width.

| Role          | Desktop (1200px) | Mobile (390px) |
| ------------- | ---------------- | -------------- |
| Page title    | 60px / 1.14      | 40px / 1.14    |
| Section title | 32px / 1.14      | 24px / 1.14    |
| Card title    | 22px / 1.14      | 18px / 1.14    |
| Lead          | 28px / 1.43      | 21px / 1.43    |
| Article       | 20px / 1.8       | 18px / 1.68    |
| Body          | 18px / 1.55      | 16px / 1.55    |
| Metadata      | 16px / 1.55      | 14px / 1.55    |

The previews load the [fonts](/assets/brand/fonts.css) locally. Select Redesign in the design system to export the approved family stacks, sizes and line heights for either frame.

## 04 · Spacing

Approved on 12 December 2026. Use the [spacing scale](/foundations/spacing/) for gaps, margins and padding. Multiply the 4px base by 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14 or 16. Icons use an 8px gap and action groups use 12px.

| Role        | Desktop (1200px) | Mobile (390px) |
| ----------- | ---------------- | -------------- |
| Card inset  | 24px             | 16px           |
| Row inset   | 24px             | 20px           |
| Section gap | 56px             | 32px           |

## 05 · Layout

Approved on 12 December 2026. Align navigation, article covers, summaries, body text, related posts and footer to the [same column](/foundations/layout/). Place the table of contents beside the column at 101rem and above and before the article text on smaller screens.

| Role              | Desktop (1200px) | Mobile (390px) |
| ----------------- | ---------------- | -------------- |
| Content           | 1072px           | 350px          |
| Side gutters      | 64px             | 20px           |
| Navigation height | 64px             | 56px           |

## 06 · Corner radius

Approved on 12 December 2026. Use [squircle corners](/foundations/shape/) on rectangular components. Set the radius to 10px for controls, 18px for cards and menus, and 22px for dialogs at the default text size. Keep portraits, orbit artwork and dots round. Browsers without CSS squircle support use the same radii with round corners.

Use the Pittawat Blue gradient and 14px backdrop blur on navigation, cards, menus and dialogs. Keep actions, fields and reading backgrounds solid. Reserve shadows for overlays. Use opaque surfaces when blur is unavailable and remove the gradient and blur in reduced transparency and forced colors modes.

## 07 · Iconography

Approved on 12 December 2026. Pair [Lucide outline icons](/foundations/icons/) with text. Hide decorative icons from assistive technology and give icon-only controls an accessible name.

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

Approved on 12 December 2026. The [Button library](/components/Button/) shows all three sizes and five states.

- **Primary** (`default`) highlights the main action with white text on the translucent blue gradient.
- **Outline** gives a secondary action a clear edge, such as View details.
- **Subtle** keeps frequent tools like Search and Close quiet until hover or focus.

Use [Button](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/Button.tsx) in React and [buttonVariants](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/buttonVariants.ts) for Astro markup and dynamically created controls. Keep Button sizing in [button.css](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/button.css) and the shared primary fill and Button states in [actions.css](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/core/actions.css). Small, default and large buttons measure 32, 36 and 40px high respectively. A single icon makes the same size square. Give it an accessible name and reserve room for the 44px pointer target.

## 09 · Badge

Approved on 12 December 2026. Use [Badge](/components/Badge/) for static metadata, counts and statuses. Subtle is the default. Primary adds emphasis and Outline adds an edge. Pair success, warning and error tones with descriptive text. Keep navigation and actions in links and buttons.

## 10 · Tooltip

Approved on 12 December 2026. Use [Tooltip](/components/Tooltip/) for supplementary hints on hover and keyboard focus. Give the trigger its own accessible name. Escape dismisses the hint.

## 11 · Separator

Approved on 12 December 2026. Use [Separator](/components/Separator/) between groups. Use a horizontal rule in a stack and a vertical rule in a row. Keep it decorative unless the boundary conveys meaning.

## 12 · BrandIcon

Approved on 12 December 2026. Use [BrandIcon](/components/BrandIcon/) for brand marks. Small, default and large marks measure 16, 24 and 32px. Optional tiles measure 32, 44 and 56px. Hide marks beside visible labels from assistive technology and name standalone marks.

## 13 · Input

Approved on 12 December 2026. Use [Input](/components/Input/) for text and search, with optional leading or trailing icons. In tag search, a leading `#` changes the search icon to a tag. Hide the placeholder on focus. Hover brightens the translucent fill and shares one border with focus.

## 14 · Textarea

Approved on 12 December 2026. Use [Textarea](/components/Textarea/) for multiline text. Choose a fixed height or let the field grow with the content. Show a live count when a character limit applies. Share the Input surface and interaction states. Read-only fields ignore pointer interactions and allow keyboard selection.

## 15 · Label

Approved on 12 December 2026. Connect each [Label](/components/Label/) to its field. Leave optional labels plain. Place a raised red asterisk immediately after a required label and a muted lock beside a read-only label.

## 16 · Switch

Approved on 12 December 2026. Use [Switch](/components/Switch/) for binary settings. A squircle thumb slides along a translucent track. A check or cross distinguishes the states. Raise the thumb on hover and mute the colors during a drag. Support click, drag and keyboard activation.

## 17 · Select

Approved on 12 December 2026. Compose [Select](/components/Select/) with SelectItem for fixed choices. Group related choices with SelectItemGroup. Nest a labelled Select for a submenu that opens beside its parent row or uses a Back button on narrow screens. Keep focus on the trigger when opening. Use a checkmark for single selection and squircles for multiple selection. Join adjacent selected backgrounds and round only the outer corners.

## 18 · Combobox

Approved on 12 December 2026. Use [Combobox](/components/Combobox/) for searchable choices. Reuse the Select item states, keyboard navigation and grouped choices. Show selected values with their icons when collapsed. Keep the list open while selecting multiple values.

## 19 · Archive

Approved on 13 December 2026. Use [Archive](/components/Archive/) for posts, topic pages, projects, publications and talks. In the default newest-first view, feature the latest item above a two-column grid. Give filtered matches equal space. Keep topic search in place as selected filters wrap above the results. Preserve selections when readers hide the sidebar.

## 20 · ArchiveToolbar

Approved on 13 December 2026. Use the Search First layout in [ArchiveToolbar](/components/ArchiveToolbar/). Place the live count to the right of search and align the filter toggle with the sidebar. Use a minimal badge for the number of active filters. Search every topic, make the entire All topics row tappable and allow multiple topics and years. Reveal alternate language and sort choices on hover or keyboard focus. Show both choices on small screens and touch devices.

## 21 · Footer

Approved on 13 December 2026. Use the compact profile directory in [Footer](/components/Footer/). Group Google Scholar and ORCID under Research and the other profiles under Elsewhere. Pair each brand icon with a visible name in a small Subtle button. On phones, place the groups side by side below the site logo and hide the tagline. Keep the original Thai Webring logo alongside its label.

## 22 · SearchModal

Approved on 13 December 2026. Use Compact in [SearchModal](/components/SearchModal/). Pair the 46px search field with a Filters menu that shows match counts by type. Show the number of selected types on the trigger. Keep the type icon, highlighted title and metadata together in each row. Use the arrow keys to move and Enter to open the active result. Type # to search by topic.

## 23 · Content and MDX

Approved on 13 December 2026. Start with [Prose](/components/Prose/) for article text. Use Anuphan for headings and Krub for paragraphs. Keep links underlined and mark quotations with a blue rule. Use subtle table headers, thin row separators and right alignment for numeric columns. Give code samples a language badge and a copy button.

Use the TL;DR variant of [Callout](/components/Callout/) for the article excerpt. Its violet summary icon and soft gradient distinguish it from information, tips, warnings and notes. Pair blue, green, amber and neutral tints with the matching icon when a title is present. Keep [Figure](/components/Figure/) images in their natural proportions with a centered caption. Use [Latex](/components/Latex/) inline or on a separate line and let long equations scroll within the column.

Use [TableOfContents](/components/TableOfContents/) to show readers where they are. Indent subsections, highlight the current heading and keep the section count visible when the list is collapsed.
