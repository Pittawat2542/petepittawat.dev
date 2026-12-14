# Frontend Style Architecture

This guide defines how Astro, React, and CSS should work together in this repository so visible UI changes do not silently render incorrectly.

It exists to prevent a specific failure mode:

- a component change looks correct in markup
- the relevant CSS lives far away from the component
- style scoping rules are mixed or misunderstood
- the route still builds, but the page looks broken in the browser

## Ownership at a glance

| Change                                         | Owner                                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Page composition, section spacing or landscape | Page layout and Summit                                                          |
| Homepage section details and About cards       | Adjacent component styles. Load About shared styles before section rules.       |
| Writing grid and localized archive link        | WritingList, with explicit latest and related variants                          |
| Reading outline and active heading             | OutlineRows and the reading bar controller, keyed by heading ID                 |
| Choice selection, keyboard movement and forms  | Select, its private navigation hook, option tree and `HiddenNativeSelect`       |
| Search loading and completion                  | The lazy search entry, search feature and framework-independent search contract |
| Routes, sorting, filters and series position   | Pure listing, collection, slug and series modules                               |
| Published content and artwork                  | Structured frontmatter reader, asset manifest and independent file validation   |

Use `node scripts/browser/compare.mjs BASE_DIST CANDIDATE_DIST` with two independently built sites. Both builds use the same Playwright installation. Review the inventories and any visual differences in `output/playwright/compare`. Run the behavioral suites separately to check motion, keyboard interaction and browser history.

Use the design library route `/preview/thai-article/` to check full-length Thai prose, figures and headings against real MDX. The catalog comparison frames intentionally show short excerpts.

## CSS hierarchy

Start with [BaseHead](../src/components/layout/core/BaseHead.astro) for the public site. It imports [tokens.css](../src/styles/tokens.css), which imports [brand.css](../src/styles/brand.css), then [global.css](../src/styles/global.css) and the font files.

1. **Brand** defines palette primitives, theme colors and artwork gradients. The metadata generator also reads this file.
2. **Tokens** assign roles to those values and define type, spacing, shape, elevation and motion. Theme, viewport and user preference rules override the defaults.
3. **Global CSS** maps tokens into Tailwind, defines shared utilities and handles document defaults, the page shell, keyboard focus and reduced motion.
4. **Feature and component CSS** loads through the component that renders the UI. Shared styles live in [styles/components](../src/styles/components). Imported CSS is global even when imported by an Astro component. An Astro `<style>` block scopes its selectors to the component markup.
5. **Other entry points** have their own imports. [Search](../src/components/search/search.css) loads on demand. The [design library](app/src/base.css) imports the shared tokens and preview foundations. Only some previews import the full site stylesheet. [Social images](../scripts/blog-og.css) have a separate fixed canvas.

### Cascade order

For normal author declarations, layer priority increases from `properties` through `theme`, `base`, `components` and `utilities`. Unlayered rules win over those layers. Important declarations reverse layer priority. Within the same layer, check selector specificity and source order. Astro scoping adds selector specificity without creating another layer.

The page shell and several element defaults live in the utilities layer. Most component rules are unlayered. [Badge](../src/components/ui/core/badge.css) and [form fields](../src/styles/components/glass-input.css) establish the layer order because Astro can emit them before the global stylesheet. A component that needs a utility in an isolated preview can use `@reference` and `@apply`, as [BrandIcon](../src/components/ui/core/brand-icon.css) does.

### Finding a rule by name

- [Archive](../src/components/listing/Archive.astro) imports [archive.css](../src/styles/components/archive.css) followed by [archive-states.css](../src/styles/components/archive-states.css). The first file orders results, layout, controls, switches and featured blog card rules. The second handles visibility, rendering and featured title sizing. Use `archive-*` for shared layout, `archive-blog-*` and `archive-work-*` for the two card lists. Keep `data-*` hooks stable for filtering and navigation.
- [Post directories](../src/styles/components/post-directories.css) own tag and series links. [Card interactions](../src/styles/components/card-interactions.css) own hover, focus and press feedback. [Media cards](../src/styles/components/media-card.css) own media, badges, body and footer layout.
- [AboutPage.css](../src/components/pages/about/AboutPage.css) loads before individual About sections. Homepage sections combine scoped styles with adjacent stylesheets for rules that reach across component boundaries. The activity archive links and 404 star links have independent layouts.
- Before deleting a rule, check generated markup, JavaScript class and dataset changes, library samples and the [foundation exporter](app/src/foundations/specimen.js). It constructs token names at runtime. A missing literal reference alone cannot establish that a token is unused.

## Goals

- Keep style ownership obvious.
- Keep Astro style scoping predictable.
- Make frontend review explicit instead of implicit.
- Require rendered verification for visible UI changes.

## Non-Negotiable Rules

### 1. Use one Astro scoping model per file

Default to scoped `<style>` blocks.

Use `:global(...)` only for deliberate escapes inside a scoped `<style>` block.

If a file uses `<style is:global>`, do not use `:global(...)` in that same file.

Valid scoped example:

```astro
<section class="hero-shell">
  <slot />
</section>

<style>
  .hero-shell {
    padding: 1.5rem;
  }

  .hero-shell :global(a) {
    text-decoration: underline;
  }
</style>
```

Valid global example:

```astro
<style is:global>
  .prose-shell h2 {
    margin-top: 2rem;
  }
</style>
```

Invalid mixed example:

```astro
<style is:global>
  .prose-shell :global(h2) {
    margin-top: 2rem;
  }
</style>
```

### 2. Components own their primary visuals

Each component should own the styles that define its visual identity:

- typography
- spacing inside the component
- borders, backgrounds, shadows
- hover, focus, active, expanded, and selected states

Parent layouts may control:

- placement in page grid
- outer spacing between sections
- width and stacking behavior

Parent layouts must not define the primary visual styling of nested component internals.

Invalid ownership pattern:

```astro
<!-- Parent layout -->
<Sidebar>
  <Toc />
</Sidebar>

<style>
  .sidebar .toc-link {
    padding: 0.75rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.08);
  }
</style>
```

Preferred pattern:

```astro
<!-- Parent layout -->
<div class="sidebar-slot">
  <Toc />
</div>

<style>
  .sidebar-slot {
    width: 100%;
  }
</style>
```

The `Toc` component should own `.toc-link` styling itself.

### 3. Use shared styles only for truly shared surfaces

Put styles in `src/styles/components/` only when all of the following are true:

- the styles serve multiple independent components or pages
- the styles are not tightly coupled to one component's DOM structure
- the styles represent a stable shared pattern rather than one-off page composition

Use colocated component styles when any of the following are true:

- the selectors depend on one component's internal class names
- the styling defines a component's personality or states
- the markup and styling are likely to evolve together

### 4. Large layout styles need explicit boundaries

Long `.astro` layout files are allowed only when their styling is limited to true layout concerns.

When a layout begins styling:

- nested component internals
- content widgets rendered from child components
- multiple unrelated page sub-systems

split the ownership.

Typical split direction:

- page shell and section spacing stay in the layout
- component visuals move into the component or a colocated stylesheet
- shared tokens stay in global styles

### Shared scales

Edit [the foundation tokens](../src/styles/tokens.css) to adjust the whole site. Keep theme colors in [the brand palette](../src/styles/brand.css). Both Astro applications load the same foundations.

| Intent                 | Use                                                                                                                                                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spacing                | Start with `--gap-icon`, `--gap-actions`, `--inset-card`, `--inset-row`, `--space-stack` or `--space-section`. For local layout, use multiples of `--space-1` (0.25rem). The half steps `--space-half`, `--space-1-5`, `--space-2-5` and `--space-3-5` support dense clusters. |
| Shape and controls     | Use inner, control, card, dialog or pill radii. Derive related corners from the same control radius. `--control-height` keeps a 44px floor. Button and field variants use their own sizes.                                                                                     |
| Type                   | Use `--type-*` roles in components. The shared `--size-*` primitives stay in the foundation. Choose `--leading-title`, `--leading-heading`, `--leading-control`, `--leading-lead`, `--leading-body` or `--leading-prose` for line spacing.                                     |
| Elevation and feedback | Reuse menu, action, raised, floating or overlay shadows. Use `--surface-on-image` with `--brand-on-solid` for controls over artwork.                                                                                                                                           |
| Motion                 | Use `--motion-duration-*` for state changes. Popovers share enter and exit times. Use the duration aliases to pick up reduced motion.                                                                                                                                          |

Keep canvas geometry, illustration palettes, hairlines, relative inline sizing, responsive image crops and animation choreography with their owners. Use calculations for alignment constraints such as the activity timeline. Avoid creating an alias for every individual measurement.

### Shared colors

Change `--pittawat-blue` in `brand.css` to update the palette and static browser metadata together. Keep it an opaque six-digit hex value. The site generates the manifest and tile configuration at their original URLs. The performance audit compares both files and the homepage metadata with the source color.

- Pick a theme-aware role in `tokens.css` for each foreground, border and surface. Use [matching status pairs](brand/README.md#redesign-color-roles) for messages and controls. Search alerts use the same warning foreground and tint as badges. Keep the warm accent for decorative artwork and topic identity.
- Use `--surface-interactive`, `--surface-hover`, `--surface-selected`, `--border-hover`, `--border-focus` and `--opacity-disabled` for shared states. Keep mixes involving `currentColor` on the element and use the shared tint percentages.
- For media, use `--text-on-dark` on fixed dark surfaces. Use `--highlight-rgb` and `--scrim-rgb` for layered gradients. Keep mask coverage, content-derived tag hues and illustration palettes local.
- The library uses `palette-light` for light colors in comparison frames. The site uses `light` to activate its full styling, including card elevation. Historical examples retain their own appearance.

Run `pnpm test:content` for color policy checks. Site and library browser suites measure status text on tints and solid fills in both themes, with minimum contrast ratios of 4.5 for text and 3 for status borders against the canvas.

### 5. Use the project typography system

Font sizes must communicate intent, not isolated pixel matching.

Use these project-level typography APIs for runtime UI:

- `type-control` for interactive labels and `type-meta` for supporting information. Avoid `text-xs` and `text-sm` because the project roles change independently on phones.
- semantic type utilities such as `type-meta`, `type-body`, `type-prose`, `type-card-title`, `type-section-title`, `type-page-title`, and `type-home-display`
- component-local `font-size: var(--type-*)` declarations when the component owns a distinctive visual surface

Do not add raw runtime font sizes:

```css
/* Avoid */
.card-title {
  font-size: 1.93rem;
}

.hero-title {
  font-size: clamp(2rem, 6vw, 5rem);
}
```

Use semantic tokens instead:

```css
.card-title {
  font-size: var(--type-card-title);
}

.hero-title {
  font-size: var(--type-page-title);
}
```

Avoid numeric arbitrary Tailwind text utilities such as `text-[11px]` or `text-[1.8rem]`.
Color-only arbitrary utilities such as `text-[color:var(--accent)]` are still valid.

Fixed-canvas generation code, embedded article assets, and non-runtime content illustrations may use explicit numeric font sizes when the visual format requires exact coordinates and sizing.

## Frontend Verification Workflow

Visible UI changes must not be closed from static checks alone.

For frontend changes, the author must:

1. Run `pnpm lint`.
2. Run `pnpm build`.
3. Open the affected route locally.
4. Verify desktop layout.
5. Verify one narrow/mobile viewport.
6. Verify relevant interaction states:
   - hover
   - focus
   - expanded/collapsed
   - selected/active
   - empty/error/loading states when applicable
7. Capture before/after screenshots for any visible UI change.
8. Attach those screenshots in the PR.

## Reviewer Checklist

Reviewers should explicitly verify the following for frontend changes:

- Does the component own its primary visual styling?
- Is Astro style scoping used consistently in each edited file?
- If `<style is:global>` is present, is `:global(...)` absent from that file?
- Are shared styles actually shared, or are they styling one component from afar?
- Does runtime typography use project text tokens or semantic utilities instead of raw numeric sizes?
- Did the author provide desktop and narrow/mobile screenshots?
- Did the author verify the interaction states affected by the change?

If any answer is "no" or "unclear", the PR is not ready.

## UI Verification Checklist

Use this checklist in PR descriptions and local review:

- Route opened locally
- Desktop checked
- Narrow/mobile viewport checked
- Hover state checked
- Focus-visible state checked
- Expanded or collapsed state checked when applicable
- Active or selected state checked when applicable
- Before screenshot attached
- After screenshot attached

## Dry Run: Blog Post TOC Incident

This checklist would have caught the recent TOC issue in three places:

1. **Style-scoping review**
   The edited layout mixed `<style is:global>` with `:global(...)`, which violates the single-model rule.

2. **Ownership review**
   The TOC component markup changed, but most of the TOC styling still lived in the blog post layout instead of the TOC component.

3. **Rendered verification**
   Opening the blog post route and checking the expanded TOC on desktop would have shown that the new visual treatment had not actually applied.

## Adoption Checkpoint

After the next 5 frontend PRs that change visible UI:

- review whether screenshot evidence was consistently attached
- review whether authors actually documented desktop and narrow/mobile checks
- review whether reviewers caught ownership or scoping issues before merge
- list any misses that still escaped review

If the same class of issue continues to slip through, escalate to automation-first safeguards rather than expanding manual guidance further.

## Related Project Artifacts

- Debt inventory and cleanup plan: [frontend-style-debt-audit.md](./frontend-style-debt-audit.md)
- [Design Library](./app/README.md) and [design philosophy source](./design-philosophy.md)

## Navbar

The site and the interactive library preview render the same [Navbar](../src/components/layout/core/Navbar.astro). Keep labels and routes in site copy and pair them with [section icons](../src/components/header/navIcons.ts). Both layouts use the Subtle button treatment. The current link keeps its tint and a 3px primary rule. Desktop links fill the bar height and mobile links use the control radius.

Below 960px the bar floats above the page. Its native popover works without JavaScript. Pointer input fades and scales the menu from the toggle. Keyboard and reduced-motion interactions skip that transition. Keep the surface opaque when the visitor requests reduced transparency.

The site defaults to dark and restores a saved light theme before paint. Each library example starts with the library theme and keeps its own changes local.

## Footer

The [footer](../src/components/layout/core/Footer.astro) owns the bilingual home link, copyright, Thai Webring link and Back to top control. The [profile data](../src/data/site/profiles.ts) feeds structured metadata and the About and Contact sections. The UI maps each profile to its brand icon. The portrait's pause control sets the document motion preference for the footer.

## Editorial component contracts

- Prefer semantic surfaces (`--surface-card`, `--surface-overlay`, `--surface-selected`) and shared radii (`--radius-control`, `--radius-card`, `--radius-dialog`) over per-component palettes or arbitrary rounding.
- Use the default `Button` for the primary action, `variant="soft"` for a tinted action that gains the primary gradient on hover and focus and `variant="subtle"` for quieter actions. Use ordinary anchors for inline links. Pass `href` for navigation styled as a button. Download and external links get automatic icons. Set `autoIcon={false}` when supplying your own icon as a child.
- Button sizes are `sm`, `default` and `lg`. A single SVG icon renders square at the selected height. Supply an accessible name, for example `<Button size="sm" aria-label="Search"><Search /></Button>`.
- Use `Badge` for static labels. Choose `subtle` (default), `minimal` for inline counts, `primary` for emphasis or `outline` for a visible edge. Set `tone` to `neutral` (default), `success`, `warning` or `error`. Pair status colors with meaningful text. Include a hash in the label when needed. Use a link for navigation and a button for actions.
- Use `Separator` for a quiet break between groups. Set `decorative={false}` for a semantic boundary. Use `Tooltip` for short supplementary hints and name the trigger independently.
- Use `<BrandIcon size="sm" />` beside text (16px), the default for standalone marks (24px) and `size="lg"` for emphasis (32px). The optional `tile` adds a 32, 44 or 56px square around the same mark. Give meaningful icons an accessible name with `decorative={false}`.
- A basic `Card` groups related content in a section. Astro renders the React component as static HTML. Use `as="div"` for a visual wrapper, `as="article"` for a standalone item or `as="aside"` for complementary material. Its default padding grows at the medium breakpoint. Use `padding="compact"` for a fixed inset or `padding="none"` when the page owns spacing.
- Use `Card as="a"` for a single destination. Adding `media` or `footer` gives the card a dedicated body. Keep the default article element when the card contains independent actions.
- Use `BlogCard` for article links in listings, homepage highlights and suggested reading. Set `nextInSeries` on the first suggestion when it continues the current series.
- Projects, talks and publications share `CollectionCard`. It shows up to two direct links in one row. The second appears only when both fit. Keep all resources in `CardDetailsTemplate` alongside the full metadata and byline.
- All four content card types use `Cover`. The site theme selects the generated artwork and fallback gradient. Native picture media queries follow the operating system without scripting. Library frames have independent theme controls. Article heroes use Atlas artwork and keep cover metadata for social cards.
- `SegmentedControl` renders buttons for archive language and sorting choices, and links for article translations. The archive owns the hover disclosure behavior.
- Compose React dialogs from `ui/core/dialog`. Place the title in `DialogHeader`, scrolling content in `DialogBody` and optional actions in `DialogFooter`. The header includes a close button. Set `closeLabel` to name it or pass `false` to hide it. Use `DialogClose asChild` for a custom dismiss action. Set `--dialog-width` on the content for a wider panel.
- Listing details load `CardDialog` on demand. Card previews use the same Radix dialog. Keep shared panel and backdrop rules in `dialog-surface.css`, card layout in `card-details.css` and search layout in `search-modal.css`.
- `BaseLayout` owns content width, gutters and top clearance. `Container` adds no second gutter. Component-owned introduction spacing uses `--page-intro-top` and `--page-intro-bottom`.
- `src/styles/typography.architecture.test.ts` checks runtime Astro, React and CSS for independent numeric font sizes. It also checks fixed spacing, radii and line heights in CSS and Astro style blocks. Fixed-canvas content/assets and article-relative `em` sizes are deliberate exceptions.
- Verify normal, hover, keyboard focus, selected, expanded, disabled and relevant loading/empty/retry states. Capture desktop and mobile production previews; JavaScript-disabled content and reduced-motion illustrations must remain usable.

Component stylesheets must not establish a cascade layer before the global Tailwind layer order. In particular, prose styles load before the base stylesheet on article routes: keep those component-owned rules unlayered so they cannot place `utilities` below the reset and remove page-shell padding.

## Archive component plan

Readers can browse recent work, explore a topic or find a specific item. The design library exposes two components for these tasks.

| Component        | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Archive`        | Lay out the heading, controls, results and empty state. Show the newest item first, followed by two columns of cards. Use a single column on phones.                                                                                                                                                                                                                                                                                                                                                                                       |
| `ArchiveToolbar` | In the Search First layout, place sorting and blog language opposite the title. Show the other choice on hover or keyboard focus and both choices on touchscreens. Align the filter toggle with the sidebar and place the live count to the right of the main search. Keep active chips above the results so topic search stays in place. At 60rem and above, Hide filters gives results the full width. Show filters restores the sidebar with selections intact. On smaller screens, filters start closed and switches sit above search. |

`WorkArchive` supplies project, talk and publication cards. `BlogArchive` supplies language switching and initial topics. `BlogResults` also renders the alternate language fragment. The design library loads the production project archive in an isolated frame so it exercises the same controls and cards.

The seven most frequent topics stay in a stable order. Each count includes the query and field filters and ignores the active topic so readers can compare alternatives. Search topics filters the complete topic list, including topics outside the first seven. **All topics** expands the full list alphabetically. Toggle any row to add or remove a topic. The compact switch above results shows Newest and Oldest. Projects, publications and talks pair the Date/Title switch with the order switch. Both show the current choice until hover or keyboard focus on desktop. Touch devices show both choices at all times. Title changes the switch to A–Z and Z–A. The shared Select handles field filters. Readers can select multiple topics, years, project types, publication types and talk audiences. Results match any choice within a field and must match every active field. Each choice has its own removable chip and URL parameter. Talks separate delivery mode (On-site, Online or Hybrid) from venue. Only recorded venues appear in the venue filter.

Keep cards in the initial HTML. Use the URL to restore search, filters and order. While a query, filter or non-default order is active, show equal-size results. Clearing all restores the newest-first view and returns focus to search. Verify deep links, language changes, empty results and keyboard focus whenever the archive changes.
