# Design token visual review

The reviewed change is the transition from `ae46fb86` to `d3e353d3`. The intervening commit `e6e0e24d` only fixes property access in the design library's Thai article fixture. The [scenario registry](../scripts/browser/visual-review.mjs) records the exact 38 screenshot keys and the reason for each change.

## Findings

I compared the original and updated screenshots, inspected the difference images for equal-sized captures and checked the rendered pages in Chromium. All 41 cases retained the same visible text, document width, focused element and visible HTML element count. No new overflow clipping or change in text line count appeared in the inspected elements. Font family, size and weight were unchanged.

| Scenes                                                        | Count | Observed change                                                                                                                                                                   |
| ------------------------------------------------------------- | ----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| English and Thai home at 390 and 1440                         |     4 | Shared heading and lead spacing, work card insets and activity corners. English page heights changed by +27 and −6 px, Thai by +20 and −3 px. The artwork moved with its section. |
| Home at 699, 700, 701, 759, 760, 761, 768 and 1024            |     8 | Hero line spacing and link gaps repositioned the portrait and research cards. Each width retained its layout and text wrapping.                                                   |
| About at 390 and 1440                                         |     2 | Heading and proof point line heights added 4 px to each full page.                                                                                                                |
| Blog at 390 and 1440, plus 1024 hover                         |     3 | Title and field line heights repositioned the rows. The desktop topic inset rose from 3 to 4 px with a matching negative margin. Hover stayed on the lead card.                   |
| Search results at 1440                                        |     1 | Title and metadata leading changed the result rows. The empty, loading and error screenshots remained identical during the spacing migration.                                     |
| English and Thai article at 390 and 1440, plus Thai 390 focus |     5 | Title and subtitle leading moved the introduction vertically. Thai marks remained clear. The keyboard focus target stayed in place.                                               |
| Projects at 390 and 1440, 768 focus and 1440 year filter      |     4 | Heading and filter spacing moved the cards. Resource gaps moved from 4.8 to 4 px. The selected year and focus indicator remained visible.                                         |
| Projects at 1440 with year picker open                        |     1 | The shared shadow changed menu tint and the option mark radius rose from 7 to 8 px. The nested panel and option corners still align.                                              |
| Publications at 390 and 1440                                  |     2 | Title, byline and field leading changed. Author highlight corners rose from 4 to 8 px.                                                                                            |
| Talks at 390 and 1440                                         |     2 | Archive leading and resource gaps changed with the shared collection styles.                                                                                                      |
| Tags and series at 390 and 1440                               |     4 | Heading leading moved the content below. The directory controls and links stayed present.                                                                                         |
| 404 at 390 and 1440                                           |     2 | The shared heading and responsive description leading changed the position of the recovery links.                                                                                 |

## Warning color follow-up

The search failure icon now shares the warning badge foreground and tint. Comparing `b932d5f3` with `ca721f9c` at 1024px in light mode flagged 75 pixels. Inspection of the difference image located them on the cloud icon. The label, retry action and layout stayed in place. A browser test checks the foreground and background against the production tokens in both themes.

Only `_blog_-1024-light-error` uses the independently built `ca721f9c` reference on the two pre-migration bases above, the pre-color base `357e975d` and the immediately preceding `b932d5f3`. The 38 spacing scenes retain their original reference. Empty and loading states still compare directly with the base. The 75 pixels describe an observation, never a tolerance.

## How the check works

The workflow builds the actual pull request base and candidate separately. It builds the pinned spacing and warning revisions only for their listed bases. All CI builds use frozen dependencies and the same browser. The historical `ae46fb86` build runs generation, Astro compilation and performance checks separately because its root type check fails on the unrelated fixture. The candidate and reviewed reference run the full build.

For each listed scene the candidate must match the independent reviewed build, including dimensions. Every other scene compares against the original base. All other base revisions use the ordinary two-build comparison. A reversion of an approved change also fails. The pixel threshold, antialiasing behavior and retry policy are unchanged. There are no new masks, allowed pixel counts or skipped scenes.

Review the CI artifact's `results.json` for both the original and enforced differences. Dimensions follow base, candidate and, when present, reviewed order. The artifact contains the captures, inventories and pixel differences for equal-sized images. For changes in dimensions, compare the full captures side by side.

For an ordinary local comparison run `node scripts/browser/compare.mjs BASE_DIST CANDIDATE_DIST`. For the migration review, build the applicable pinned checkouts separately and supply the environment variables below. The workflow verifies the Git revisions before building.

```sh
BASE_SHA=ae46fb86eb636463c6c7e47453f5e92a08865d5f \
REVIEWED_SHA=d3e353d39ff03a51efa223037b0bc22422447202 \
REVIEWED_DIST=../reviewed/dist \
WARNING_SHA=ca721f9c3d8afa9e8a0026914d3e12b707d7ad10 \
WARNING_DIST=../warning/dist \
node scripts/browser/compare.mjs ../baseline/dist dist
```

Manual workflow runs require an explicit, distinct baseline commit. Once the migration is in the base branch, no approval is needed for it. For a color-only comparison, omit both `REVIEWED_*` variables and set `BASE_SHA` to the matching base. Retire each reference when no active branches use its listed bases.
