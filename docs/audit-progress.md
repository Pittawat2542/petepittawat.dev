# Maintenance audit closeout

The comparison starts at `575a56a7`. Each row names a local Git checkpoint and the evidence used to decide what to change or retain. The [architecture guide](frontend-style-architecture.md) describes ownership going forward.

## Implementation checklist

| Phase and audit area                        | Checkpoint                             | Outcome and verification                                                                                                                                                                                                                                                                              |
| ------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 · §7 regression protection                | eeec1992, dd9b60e6                     | Split the two suites by feature. Shared preview setup, diagnostics, Chromium captures, inventories, separate library and cross-engine jobs. The original 90 site and 60 library cases passed after splitting.                                                                                         |
| 1 · §1.1 saved data and index               | 19a42bec, 5e7465bc                     | Validate search records before handing them to the UI. Recover from storage failures, normalize history and limit it to six entries. History tests and site regressions exercise malformed input, reopen and retry.                                                                                   |
| 1 · §§1.2–1.3 translation and snapshots     | 8557dfad, d4d27eb9, 235e0d84, c755cfe0 | Include optional leads and nested reasons, preserve nontranslated fields, reject incomplete responses. Translation fixtures and a second formatted article regeneration with identical hash cover both paths.                                                                                         |
| 1 · §1.4 language                           | 54b571cc, 235e0d84                     | Interface locale controls homepage links, skip link, progress and article names. Check the Thai route and language fallback separately from article language.                                                                                                                                         |
| 1 · §1.5 reset                              | bdea8155                               | Derive reset from actual state. Exercise all nondefault orders and one-character query removal including the resulting URL.                                                                                                                                                                           |
| 1 · §1.6 artwork                            | 5b634635, 5eaeba99                     | Saved theme governs scripted pictures and fallback surfaces. Resynchronize detached locale fragments on insertion. Test mismatched preferences, both locale switches, failed images and live OS changes with scripts disabled.                                                                        |
| 1 · §4.8 error metadata                     | d4d27eb9                               | No canonical to the missing slash route. Browser check for noindex and absent canonical.                                                                                                                                                                                                              |
| 2 · §2 typography, theme and literal values | ee9db67d, 22c53bdb                     | Semantic search and small text roles, Select and status styling, shared spacing and timing. Architecture fixtures cover font shorthand, inline sizes, inappropriate fallback and content components. Preserve relative prose and math scaling. See both review files below.                           |
| 3 · §§3–4 archive and data contracts        | ae2b3023                               | Share listing policy, UTC collection anchors, legacy publication identities, search types, translation groups, identity data and author helpers. Select work by stable IDs and resource roles. Domain and search tests plus an unchanged search index cover identities and localized destinations.    |
| 3 · §§4.4–4.5 series and tags               | ae2b3023                               | Group series by language. Order numbered posts first, then chronological entries with stable ID ties. Derive positions and latest dates independently. Reject empty and ambiguous tag slugs in one selection pass. Test sparse numbering, date boundaries and collisions.                             |
| 4 · §§2–3 page ownership                    | d9172c7b, d792aeb4                     | About and homepage sections own their internals. Preserve the shared layout, landscape and cascade order. WritingList handles latest and related arrangements. Compare full pages and test single-result, responsive and hover behavior.                                                              |
| 4 · §§2–3 shared UI                         | 049fbc83                               | Consolidate editorial grid rules. Keep card presentation in card styles, reading typography in prose and rows in TOC styles. Group search code and lazy CSS, split surfaces, share PageIntro and field focus. Ownership tests guard the migrated selectors and dependency direction.                  |
| 5 · §3 choices and Card                     | 6be4d69a                               | Separate option trees, navigation, `HiddenNativeSelect` and popup interaction. Keep positioning and public control names. Verify keyboard, touch, disabled items, nested options, native required and reset behavior. Card negative type cases check destinations, button and padding combinations.   |
| 5 · §3 search                               | 6be4d69a, 428dd262, 5e7465bc, cb7b983e | Share pointer and keyboard selection reset, history and dismissal. Narrow session and input needs. Use events and actual opener references. Check focus return, nested Escape, modified keys, composition and lazy loading. Retain Safari's keyCode 229 check for IME confirmation.                   |
| 5 · §3 reading and archives                 | a8ce15ec, 6be4d69a, 5e7465bc           | Share outline rows and current heading identity. Keep native hashes, introduction and optional suggested reading. Isolate resource measurement, responsive layout and lazy choices. Check deep links, reflow, dialog focus and no-script access.                                                      |
| 6 · §§4.1–4.3 publishing                    | 1e489a79, c755cfe0                     | Share YAML reading, artwork primitives and asset manifest. Validate publishing inputs and actual files independently. Retain separate palettes, canvas layouts, localized paths and social artwork. Content fixtures, cover validation and identical image hashes protect output.                     |
| 6 · §4.7 delivery                           | cf0e282f                               | Allow revalidation of mutable URLs in supported header configurations. Retain immutable hashed assets. Scope worker and cache cleanup. Policy tests cover both. Deployment-specific response headers still require host verification.                                                                 |
| 7 · §5 cleanup                              | 5d7df5b5, 22c53bdb                     | Remove obsolete glass, author, navigation and card rules, settings, useGlassGlow, redundant barrels, framer-motion, unused datasets, inactive variants and serialized artwork values. Verify runtime, MDX and library consumers with compilation, browser suites, asset checks and build inventories. |
| 8 · §5 library and guides                   | d0c3ef17, c755cfe0                     | Catalog capabilities, separate choice examples, shared preview artwork adapter, aliases and production controls. Keep short comparison frames. The independent /preview/thai-article/ page renders the complete Thai MDX with real figures and anchors. Mark the old style debt list historical.      |

## Retention decisions

- [395 original style candidates](style-review.csv) use original paths and line numbers. Keep local geometry, palette details, optical adjustments, independent motion timings, syntax highlighting, Thai spacing and accessibility overrides. The scan counts review candidates, including intentional values.
- [78 original properties without direct site references](token-review.csv) include 55 removed definitions and 23 retained foundation, export or potentially indirect names. A literal reference scan alone cannot establish that an exported token is unused.
- Retain historical homepage and hero studies, separate locale asset URLs, ItemList gallery variants, script entries and dynamic motion classes. Similar historical markup, separate artwork outputs and independent verification code account for some remaining matches. Keep static Astro composition and the existing island boundaries.
- Style ownership follows the rendering component. Shared styles can remain in named stylesheets imported by the owner. Page layout rules still control placement and spacing.

## Measurements

| Metric                               |   Original |      Final |
| ------------------------------------ | ---------: | ---------: |
| Repository files scanned             |      1,512 |      1,557 |
| Matching source block pairs          |         44 |         34 |
| Style candidates                     |        395 |        313 |
| Scanned CSS properties               |        329 |        282 |
| All emitted HTML bytes               | 20,571,750 | 19,608,528 |
| All emitted CSS bytes                |    263,249 |    252,101 |
| All emitted JS bytes                 |    429,053 |    430,010 |
| Initial JS on each archive, KiB gzip |      14.81 |      14.81 |
| Initial blog CSS, KiB                |     158.18 |     147.69 |
| Initial work archive CSS, KiB        |     159.69 |     149.20 |
| Blog HTML, KiB gzip                  |      36.06 |      33.76 |
| Projects HTML, KiB gzip              |      26.70 |      27.05 |
| Publications HTML, KiB gzip          |      67.35 |      67.69 |
| Talks HTML, KiB gzip                 |      27.41 |      27.76 |

The combined script output grew by 957 bytes. The work archives gained 0.34–0.35 KiB of compressed markup. Initial script transfer remains at baseline and below the 20 KiB limit. The measurements include generated names and inline code and may vary slightly between builds.

All 155 HTML files passed link and ID checks, including the internal content-hashed Thai archive fragment whose filename changed. Public routes stayed stable. The performance audit checked 120 article pages and 105 search anchors. All 171 search records compared equal and all 717 inventoried PNG, JPEG, WebP and SVG paths and hashes matched. The 137 font files, 21 PDF files and favicon also matched. Each build contained 1,081 files.

## Reproduction and limits

Run `pnpm format:check`, `pnpm lint`, `pnpm test:content`, `pnpm run build`, `pnpm test:browser` and `pnpm docs:test`. The build includes cover validation and performance checks. Run `pnpm exec astro check --root docs/app` and `pnpm exec tsc --noEmit -p docs/app/tsconfig.json` for the library. Run `node scripts/browser/smoke.mjs` with Firefox and WebKit installed.

Local results were 123 content and unit tests, 98 site browser tests and 61 library tests passing. Both smoke engines passed. Astro reported one site hint about the Safari compatibility check. Some intermediate changes shared a full verification run. These results describe the final combined checkout.

Run `node scripts/browser/compare.mjs BASE_DIST CANDIDATE_DIST` from the candidate checkout. The CI workflow installs each revision with its own frozen lockfile. Local Chromium results were 41 matching comparisons against the original build and 41 matching same-build controls. Compare inventories and PNGs under `output/playwright/compare`. CI uploads differences on failure. The comparator fixes time, browser, locale, color scheme and viewport, suppresses motion and hides the offscreen skip link until focused. It ignores antialiasing at a pixelmatch threshold of 0.08 and retries raster differences twice. Separate interaction tests cover motion, Thai labels, theme mismatch and no-script behavior.

The visual set samples representative combinations. It does not exhaust every page at every viewport. Hosted CI and deployment were not run locally.
