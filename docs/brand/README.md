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

[Shared components](/components/Button/) use the same theme tokens as the site. Use `--surface-selected` and `--text-selected` for selected rows. The [preview palette](/assets/brand/palette.css) retains the viewer and historical comparison colors.

For a [status badge](/components/Badge/), pair `--text-success` with `--surface-success`, for example. The tint layers the text color at 10% opacity over the canvas. For an opaque fill, pair `--fill-success` with `--text-on-success`. Use `--border-success` for outlines. The CSS export keeps the existing `--ds-success-text` and `--ds-success-wash` names and includes `--ds-success-border`.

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

Use [Button](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/Button.tsx) in React and [buttonVariants](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/buttonVariants.ts) for Astro markup and dynamically created controls. Keep Button sizing, fills and interaction states in [button.css](https://github.com/Pittawat2542/petepittawat.dev/blob/main/src/components/ui/navigation/button.css). Small, default and large buttons measure 32, 36 and 40px high respectively. A single icon makes the same size square. Give it an accessible name and reserve room for the 44px pointer target.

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

The [Footer](/components/Footer/) profile directory approved on 13 December 2026 was superseded by [39 · Utility footer](#39--utility-footer) on 14 December 2026. The directory grouped Google Scholar and ORCID under Research and the other profiles under Elsewhere. It paired each brand icon with a visible name in a small Subtle button. On phones, the groups appeared side by side below the site logo with the tagline hidden.

## 22 · SearchModal

Approved on 13 December 2026. Use Compact in [SearchModal](/components/SearchModal/). Pair the 46px search field with a Filters menu that shows match counts by type. Show the number of selected types on the trigger. Keep the type icon, highlighted title and metadata together in each row. Use the arrow keys to move and Enter to open the active result. Type # to search by topic.

## 23 · Content and MDX

Approved on 13 December 2026. Start with [Prose](/components/Prose/) for article text. Use Anuphan for headings and Krub for paragraphs. Keep links underlined and mark quotations with a blue rule. Use subtle table headers, thin row separators and right alignment for numeric columns. Give code samples a language badge and a copy button.

Use the TL;DR variant of [Callout](/components/Callout/) for the article excerpt. Its violet summary icon and soft gradient distinguish it from information, tips, warnings and notes. Pair blue, green, amber and neutral tints with the matching icon when a title is present. Keep [Figure](/components/Figure/) images in their natural proportions with a centered caption. Use [Latex](/components/Latex/) inline or on a separate line and let long equations scroll within the column.

Use [TableOfContents](/components/TableOfContents/) to show readers where they are. Indent subsections, highlight the current heading and keep the section count visible when the list is collapsed.

## 24 · SectionHeader

Approved on 14 December 2026. Use B2.1, Contents, for shared section headers. Vertically center the section’s Lucide icon, Anuphan heading, blue dotted line and optional action. Let the dots fill the remaining width. Place the optional description below in Krub. On narrow screens, keep the icon, heading and dots together and move the action below the description.

Revised on 14 December 2026. Place the header directly on the page, flush with the content below. Remove the enclosing card, its border, gradient, blur and internal padding. Keep the spacing between the header and the content.

Use the default-size Subtle button for every SectionHeader link. Keep the trailing arrow visible. On fine pointers, move the arrow 3px to the right on hover or keyboard focus and ease it back on exit. Keep the arrow still for touch and reduced motion.

## 25 · SocialLinks

Approved on 14 December 2026. Use D3.1, Single row, for SocialLinks. Pair each brand icon with its visible profile name on a compact card with a distinct tinted gradient. Size cards to their labels so even Google Scholar stays on one line. Show external-link arrows when space allows.

Keep all profiles in one row when they fit. On narrower screens, wrap the cards in order and distribute the available width across each row. A lone card fills the last row.

## 26 · HeroPortrait

Approved on 14 December 2026. Use the refined Orbit HD design for the homepage portrait. Frame the circular photo with muted blue and violet rings, a soft glow and a sparse star field. Keep the orbit below Pete’s face. On hover, gently enlarge the portrait and expand the stars. Give the star and ringed planet a slight tilt.

Activating the portrait toggles the Browline logo over Pete’s glasses. The star cycles through three muted palettes, and the planet toggles a miniature rocket. Support touch and keyboard activation. Provide a pause control for ambient motion and keep the interactions available with static visuals when visitors prefer reduced motion.

## 27 · HeroIntroduction

Approved on 14 December 2026. Use Hello with A · Open columns. Lead with “Hi, I’m Pete” and a hand-drawn underline beneath Pete. Place Pittawat Taveekitworachai directly below. Highlight “reason better” and “same amount of compute?” in Pittawat Blue.

> How can we get language models to reason better with the same amount of compute?
>
> I study how to train models to decide when to spend more time reasoning.

Present the two paths in open columns with thin top rules. Pair **Solve** with a straight arrow and “Solve familiar problems with less effort.” Pair **Explore** with a branching arrow and “Try different approaches when they’re unsure.”

Scale Orbit HD with the height of the introduction within the available width. On phones, center a compact portrait above the greeting. Decision 28 updates the placement of the research approach and its responsive layout.

## 28 · HeroAffiliations and responsive hero

Approved on 14 December 2026. Show the PhD role at NTU Singapore below Pete’s full name. Use small icons and muted links for [NAIL](https://ntu-nail.github.io/people/) and [AARG](https://agents-lab.org/people/). Keep full group names accessible and place the links beside the role when space allows. Omit AI Singapore from the hero.

Keep the research question beside the portrait on wide screens. Give the training statement, Solve and Explore their own full-width area below the introduction and portrait. Keep the copy and icons from decision 27.

| Preview                                 | Layout             | Research approach                                                                                                               |
| --------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Desktop and tablet (1120px and 768px)   | A · Compact        | Place the statement, Solve and Explore in one row.                                                                              |
| Small tablet (600px)                    | C · List           | Stack the two paths below the statement with icons in the margin.                                                               |
| Phone and small phone (390px and 320px) | B · Portrait first | Center the portrait above the greeting. Give each path a row and place its description below the label on the smallest screens. |

The preview uses the hero container width to switch to C at 700px and B below 480px. At 350px and below, each path stacks its label and description.

## 29 · Retire HeroActions

Approved on 14 December 2026. Omit the dedicated action row from HomeHero. Keep the research group links and Orbit interactions. Let visitors explore publications, projects and the biography through site navigation and follow links from Selected Work.

## 30 · SelectedWorkCard

Approved on 14 December 2026. Use Spotlight for Selected Work. Feature Typhoon T1 in a full-width card with the cover beside the summary and links to the model and paper. Below it, place Prior Prompt Engineering (EMNLP 2025) and Themis in two open columns with thin top rules. Link directly to the paper and GitHub repository, respectively.

Show the work type or venue, year, title and a short contribution summary for each item. On narrow screens, move the featured cover above its summary and stack the supporting entries in the same order.

## 31 · SelectedWorkSection

Approved on 14 December 2026. Use A · Header links. Place All publications and All projects, in that order, at the right end of the SectionHeader dotted line. At section widths of 760px or less, move both links below the title within the header and let them wrap as needed.

Follow the header directly with the Spotlight cards from decision 30. Omit the introductory paragraph and keep archive links in the header only.

## 32 · ResearchInterestCard

Approved on 14 December 2026. Use A · Diagrams. Keep three equal cards in one row, with a muted diagram above each topic and question. At section widths of 580px or less, stack three compact horizontal cards. Center each diagram on the left with the topic and question on the right. Show all three cards without horizontal scrolling.

- **Behavior shaping** — How can models learn useful new behaviors while preserving the ones they already have?
- **Test-time scaling** — How can models balance exploration and exploitation on a fixed compute budget?
- **Evaluation** — How can we evaluate each decision an agent makes as conditions change?

Use a blue learning curve, violet branching paths and a green decision checkpoint, respectively. The diagrams illustrate concepts and carry no quantitative claims.

## 33 · ResearchInterestsSection

Approved on 14 December 2026. Use B · About me. Place the About me link to `/about/` at the right end of the dotted rule in the Research interests header. At section widths of 640px or less, move the link below the title within the header.

Follow the header directly with the three diagram cards from decision 32. Omit the introductory paragraph and examples toggle.

## 34 · ActivityItem

Approved on 14 December 2026. Use B2.6 · Essentials. Place the date beside a vertical timeline of connected category icons. Inside each compact outlined card, separate the colored category label and title with a thin vertical rule. Omit the venue and description. Show an external link arrow only when the item has a destination.

At section widths of 720px or less, keep the icon rail, move the date above the card and stack the category above the title without a divider. Let long titles wrap.

## 35 · RecentActivitySection

Approved on 14 December 2026. Use A · Latest three. Follow the title-only header with the three most recent ActivityItem cards from decision 34. Align a fourth dashed More activity card with the entries. Keep the timeline at three entries.

On hover or keyboard focus, use the language switcher’s horizontal slide and fade to reveal Blogs, Projects, Publications and Talks in that order, separated by vertical rules. Keep the links visible on touch devices and at section widths of 720px or less. Use two columns at 510px or less. With reduced motion, use only the fade.

Pair each archive label with its Lucide icon from decision 07. Use BookOpen for Blogs, Boxes for Projects, GraduationCap for Publications and Mic for Talks. Keep the icons and labels together during the reveal.

## 36 · LatestWritingSection

Approved on 14 December 2026. Use B · Lead essay. Place All posts at the end of the dotted rule. Show the newest post in a standard BlogCard with its cover and excerpt, alongside two stacked compact BlogCards. At section widths of 700px or less, stack all three in publication order.

Use the homepage’s language preference to select one version of each post. Keep the publisher link for externally hosted articles.

## 37 · ContactSection

Updated on 14 December 2026 for Summit. Pair each tinted profile icon with its visible name in the order Google Scholar, ORCID, GitHub, LinkedIn and Instagram. Share each row’s width and keep targets at least 44px tall. Use two research profiles above three social profiles on phones. Where those labels need more space, give Google Scholar its own row above two pairs.

## 38 · Homepage composition

Approved on 14 December 2026. Use B · Research first. Follow the hero with Research interests, Selected work, Latest writing, Recent activity and Get in touch, in that order. Keep the same reading order on phones and in Thai.

Keep Get in touch as the primary place to find profile links on the homepage.

## 39 · Utility footer

Approved on 14 December 2026. Use B · Utility in place of the profile directory from decision 21. Keep Get in touch and its five profile links on the homepage. Use the same footer on every page.

Below a fine divider, align the linked Browline mark and copyright on the left with the original Thai Webring logo and label and a Back to top link on the right. On smaller screens, keep the identity on the left and right-align the links on the next row, including when they wrap. Keep English and Thai labels visible in both themes, with 44px minimum targets and visible keyboard focus.

On hover, a pair of eyes peeks through the footer glasses, glances sideways and blinks once. Show the eyes on keyboard focus or touch press. Clicking or tapping Back to top lifts the arrow briefly and scrolls smoothly to the top. Return focus to the site logo. Keyboard activation returns immediately. With reduced motion or Pause motion enabled, keep the eyes still and return immediately without moving the arrow.

## 40 · Summit homepage

Approved on 14 December 2026. Keep the research-first order from decision 38. The homepage opens in English at `/` and has a Thai version at `/th/`. Use the orbital portrait, a star map and a grid that fades at the reading column. Connect sections with constellations. Align the observatory with the contact heading and the mountain ridge with the profile links.

On wide screens, place Typhoon T1 beside the two supporting projects. Use a horizontal lead article above two shorter cards. On phones, stack the work and writing, keep research diagrams beside the text, and align dates with activity categories. Use the Little Dipper, galaxy pen and radio dish as compact heading icons where the margins cannot accommodate illustrations. Keep the footer compact and center its two rows on phones.

Render the decorative layers without client scripts. Keep them out of keyboard navigation and assistive technology. Hide the scenery in forced colors, reduced transparency and print.

## 41 · Orbit articles

Approved on 14 December 2026. The [English article](/screens/article/) and [Thai article](/screens/thai/) pair a book and star chart with the title, optional opening question, linked tags, author, date and reading time. Keep the illustration decorative and compact on phones. Use the [language selector](/components/SegmentedControl/) above the title. The illustration is shared across articles while cards and social previews retain their existing artwork.

Give the [TL;DR](/components/Callout/) and [contents](/components/TableOfContents/) the full 67rem column. Start with one collapsed list. Keep the article within 45rem. After the list scrolls past, show the current section, section menu, text size and return link under the navbar. Keep headings reachable without scripts. An [external article](/screens/external/) links directly to the publisher and omits the reading tools.

Use one standard [BlogCard](/components/BlogCard/) and up to two compact cards. Show the connection above each suggestion. The next installment takes priority, followed by an optional editorial pick. Rank other posts by distinctive shared tags and wording, preferring varied connections. Label external destinations and language changes. Leave out suggestions without a meaningful connection.

## 42 · AboutHero

Approved on 14 December 2026. Use Skyline with Comet + Wave. Center the orbital portrait above “I’m Pete, now in Singapore.” Follow it with the introduction below.

> My name is Pittawat Taveekitworachai. I’m a PhD student at NTU, where I study how language models decide what to do with extra time to think.

Use the homepage icons alongside NAIL and AARG. Keep full group names accessible. Connect Thailand, Japan and Singapore with comets above and waves along the waterfront. Show only the country names under the landmarks. Keep all three in one row on phones.

## 43 · AboutMotivation

Approved on 14 December 2026. Use Orrery under “What drives me”. Center the compass and “Deepen, discover, and distribute knowledge.” inside the orbit. Place Deepen, Discover and Distribute in that order along its lower edge. Center the magnifying glass, galaxy and open book inside their rings. On phones, keep the compass and quote inside the orbit and stack the three principles beneath it.

## 44 · AboutJourney

Approved on 14 December 2026. Use Flyby with the Comet path under “My journey”. Follow the four chapters in chronological order from Thailand to Japan, back to Thailand with Typhoon, then to Singapore. Alternate the stories and celestial illustrations across the winding path. Stack the stories on phones with the illustrations in the timeline margin.

Let the stars twinkle gently. On hover, the planets drift and the compass rotates continuously. Pause on pointer exit and resume from the same position. End the path with a golden arc beneath the compass and a rocket heading up and left. On hover, flicker the flame and gently vibrate the rocket. Keep the ending wordless. Respect reduced motion and provide a pause control for ambient motion.

## 45 · AboutPersonal

Approved on 14 December 2026. Use Interlude under “Beyond research”. Center “I want to contribute to the world _and experience it._” above the Earthrise illustration. Set the closing phrase in blue italics. Place the paragraph about _eudaimonia_ below the scene. Give both text blocks the full section width and let them wrap naturally on phones.

Let the astronaut walk across the lunar surface, leaving footprints as the terrain, mountains, Earth and stars move at different speeds. On hover, slow the scene to 20% and show one event at normal speed. Cycle through a comet, a satellite, a whale constellation and a flying saucer on successive hovers. Resume full speed from the current position on pointer exit. Respect reduced motion and provide a pause control.

## 46 · Academic service

Approved on 14 December 2026. Use the expedition badge wall on Publications. Center the heading inside the wall. Keep the shape legend at bottom left and Reset angles at bottom right. Use round patches for conferences and workshops and octagons for journals. Repeat a venue’s motif across years, with the year on each badge. Order by newest year and latest review cycle or event month, followed by year-only entries.

Stack ACL ARR months within each year. Reveal them on hover, focus or tap. Keep reviewer patches still under a passing shadow and reserve silver reflections for area chairs. Drag sideways or use the arrow keys to turn each badge around its vertical axis. Respect reduced motion.

## 47 · Homepage sharing image

Approved on 15 December 2026. Use Neural Sky with the processor constellation for the English homepage. Place the neural network and processor above the observatory landscape. Apply a 35% navy (#010519) overlay to the scene, keeping the centered Browline icon, wordmark, tagline and author above it.
