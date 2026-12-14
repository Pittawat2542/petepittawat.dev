# Static listing performance

Blog, tag, project, publication, and talk cards render during the Astro build. The browser reads compact filter metadata and moves existing card nodes; it does not hydrate cards or calculate artwork. The first details request loads a shared Radix dialog for the listing. It reuses the card cover and clones the build-rendered body and footer from an inert template. Search loads its own controls, styles and index on demand.

English blog cards are present in the HTML. Thai cards use one shared fragment whose directory name hashes the rendered HTML, including its asset URLs. URL language preferences take precedence over storage. Failed language and search requests leave a retry control. No runtime server is needed; the GitHub Pages workflow and custom domain are retained.

## Build budgets

`pnpm build` runs `scripts/performance/audit-build.mjs` after Astro finishes. `pnpm audit:performance` can check an existing build. The audit includes inline runtime scripts and follows static JavaScript imports and module preloads on `/blog/`, `/tags/ai/`, `/projects/`, `/publications/`, and `/talks/` and requires:

- Less than 20 KiB gzip of initial JavaScript, with no React or Radix in that dependency graph.
- No hydrated listing/search islands in initial HTML.
- At most 160 KiB of initial external CSS per listing.
- Every blog cover's largest WebP variant at least 70% smaller than its original PNG, with dimensions and a smaller 800-pixel candidate for each theme.
- A valid content hash for the alternate-language fragment, no fragment URLs in the sitemap, and working search-result anchors.
- The existing custom domain and social preview assets.

Measurements on 2026-10-12, compared with commit `5b06bc7`:

| Asset                                             |         Before |               After |
| ------------------------------------------------- | -------------: | ------------------: |
| Blog startup JS, including idle listing hydration | 150.2 KiB gzip |        9.7 KiB gzip |
| Listing CSS                                       |      262.1 KiB |           251.0 KiB |
| Blog HTML                                         |  62.5 KiB gzip | about 41.3 KiB gzip |
| Blog cover downloads, summed largest variants     |  Original PNGs |       95.7% smaller |

Publication/project/talk HTML grows because dialog bodies and resources ship as inert templates. Removing hydration and the vendor bundle still reduces startup downloads. Original image sources, social previews, and downloadable resources remain available.

The build generates 800-pixel WebP covers from the 1200-pixel light and dark originals. The featured cover loads eagerly. Lazy covers use `sizes="auto"` to follow their rendered width, with fallback sizes for older browsers. The browser suite checks both themes with JavaScript disabled.

## Mobile Lighthouse audit on 2026-12-14

Lighthouse 13.8.0 ran against a local production build in headless Chrome with default mobile simulation. Each route has one baseline run and one isolated run after cleanup, except the Thai homepage, which uses the median of three final runs. Transfer totals include all resources loaded during the audit.

| Route                      | Performance | Largest contentful paint |   Layout shift |      Transfer |
| -------------------------- | ----------: | -----------------------: | -------------: | ------------: |
| `/`                        |    97 → 100 |              2.5 → 1.5 s |      0.001 → 0 | 274 → 239 KiB |
| `/th/`                     |    93 → 100 |              1.5 → 1.5 s | 0.156 → <0.001 | 324 → 289 KiB |
| `/blog/`                   |     98 → 99 |              2.3 → 2.1 s |    <0.001 both | 457 → 308 KiB |
| `/blog/agentic-workflows/` |     99 → 99 |              2.0 → 2.0 s |  0.002 → 0.004 | 220 → 191 KiB |

Accessibility, best practices and SEO scored 100 on all four routes. Lighthouse still flagged render-blocking styles and some accessible names that differ from visible text. The Thai homepage scored 95, 100 and 100. Its largest contentful paint took 2.8, 1.5 and 1.5 seconds respectively. Layout shift stayed below 0.001 across all three runs. The local server disables caching and skips the production service worker. These measurements describe cold loads and exclude production network conditions.

To reproduce, build the site and run the server without `--mobile` so Lighthouse handles throttling. The query string suppresses the benchmark overlay.

```sh
node scripts/performance/serve-benchmark.mjs dist 4330
# In another terminal, repeat for each route above.
npx lighthouse@13.8.0 'http://127.0.0.1:4330/blog/?screenshot' --chrome-flags="--headless"
```

## Browser measurements

Run the local diagnostic server with:

```sh
node scripts/performance/serve-benchmark.mjs dist 4330 --mobile
```

Open `/blog/` or `/__performance/500/` at a 390 × 844 viewport and use **Measure filters**. The server applies a shared 1.6 Mbps bandwidth limit, 150 ms request latency, gzip for text, and no browser cache. The 500-card fixture repeats the production cards with unique metadata IDs before the controller starts. The previous build used the same 500-entry content fixture with its React renderer.

| Scenario        | Before interactive | After interactive | Before slowest filter | After slowest filter |
| --------------- | -----------------: | ----------------: | --------------------: | -------------------: |
| Blog, 60 cards  |           3,933 ms |            767 ms |               36.3 ms |              26.0 ms |
| Blog, 500 cards |           3,260 ms |          1,191 ms |              238.8 ms |              73.5 ms |

The corresponding mobile LCP samples were 952 → 772 ms and 1,176 → 1,116 ms. These are individual local in-app browser runs, not statistical device benchmarks. There is **no CPU slowdown**. Filter timings cover twelve alternating queries and include two animation frames after the result count changes, so they include a visible paint. They are diagnostic measurements, separate from deterministic CI budgets.

Additional diagnostic modes:

- `/__nojs/blog/` and `/__nojs/tags/ai/` remove all scripts to inspect the server-rendered content. The AI tag page has 9 matching cards initially; all 60 cards remain in the document.
- **Find last card** exercises the browser's text-search engine. It successfully found and revealed the last offscreen card under containment.
- `--fail-first` rejects the first language request and rejects search-index requests until `/__performance/recover-search` is requested. Retry controls were verified for both.
- `--fail-module` rejects the deferred search module until recovery is enabled. Its visible retry button reloads the current URL and resumes search; filter parameters and anchors are preserved.
- `--delay-header` pauses the header module in the fixture to exercise search intent captured before initialization.
- `--reduced-motion` forces the reduced-motion stylesheet rules and media-query branch in the local fixture. Publication deep links scrolled instantly, with animations disabled. The OS preference was not changed.
- `?screenshot=1` omits the diagnostic overlay for visual comparison.

Desktop (1440 × 1000) and mobile (390 × 844) captures are saved locally in `output/playwright/`, including `blog-before-desktop.jpg`, `blog-after-desktop.jpg`, `blog-before-mobile.jpg`, and `blog-after-mobile.jpg`. Additional captures cover search, publication deep links, browser Find, no-JavaScript tag defaults, and card focus. The directory is ignored by Git.

Browser checks covered search/filter empty states and clearing, sort typeahead, tag search/counts and arrow navigation, Escape and focus return, locale preference precedence and retry, back navigation, current and legacy publication anchors, repeated deep links, project/talk dialogs and resources, and focus outlines on contained cards. Featured and grid title font sizes and line spacing were compared with the previous build. The production preview reported no browser errors.

## Validation

- `pnpm test:content` covers filtering, sorting, route defaults, URL preservation, legacy publication anchors, translation fallbacks, feed validation, and structured metadata.
- `pnpm lint`: ESLint, Astro diagnostics, and TypeScript checks.
- `pnpm build`: content-image validation, Astro diagnostics, full static generation, responsive image transforms, fragment hashing, and asset budgets.

## Static interaction ownership

The listing entry point coordinates filtering, ordering, URL and locale state, menus, and the lazy-loaded Radix details dialog through modules in `src/scripts/listing/`. Project, talk, and publication cards render native links and separate `data-details-trigger` buttons. The details controller populates one dialog from an inert template, updates the trigger's `aria-expanded` state, and restores focus when the dialog closes.

Featured presentation belongs to the card subsystem: shared class names are used during the build and by `updateCardPresentation`, and adaptive overflow rows publish normal and featured limits from their props. Collection inputs are discriminated by kind so unrelated item schemas cannot be mixed. The former React listing/explorer and filter-hook implementations have been removed.

Back-to-top and reading-progress markup is rendered by Astro. A shared browser script updates visibility, accessible progress values, and document-height changes without loading React. The progress indicator uses native CSS scroll animation when available and a transform fallback otherwise; back-to-top respects reduced motion.

Run the browser regressions against the production build. The runner starts and stops its own local Astro preview. It uses Playwright Chromium when installed and otherwise tries system Chrome.

```sh
pnpm exec playwright install chromium # optional if Chrome is available
pnpm run build
pnpm run test:browser
```

The site and design library suites each run up to four tests at a time, capped by the CPU parallelism Node reports. Tests share a browser and preview server but use separate browser contexts. Set `BROWSER_CONCURRENCY=1` to run serially when debugging, or pass another positive integer to override the limit.

Set `BUILD_DIR` to preview an alternate output directory. The suite includes English and Thai content, keyboard and focus behavior, reduced motion, navigation without JavaScript, and article layout at 390, 768, 1280, and 1440 pixels.

### Firefox and WebKit checks

Use the Playwright engines for the shared interaction tests. The pinch and touch gesture tests that call the Chrome DevTools Protocol require Chromium. WebKit checks engine compatibility, while native Safari and iOS need separate verification.

```sh
pnpm exec playwright install firefox webkit
node scripts/browser/smoke.mjs
for engine in firefox webkit; do
  SITE_BROWSER=$engine node --test --test-name-pattern='archive filters and cards keep|archive sidebar collapses|homepage presents|article layout, language and reading order at (390|1440)|archive controls use|responsive navbar|mobile menu transitions|homepage keeps all four|reduced motion keeps|multi-select keeps|topic toggles restore|blog date switch' scripts/test-browser.mjs
done
```

The delayed archive test compares the search field, filter rail, topic list and first cards before and after the controller runs. It checks all four archives at widths of 390, 960 and 1440 CSS pixels.

In a local check on 2026-12-14, the English and Thai homepages, all four archives and the Agentic Workflows article had no horizontal overflow or uncaught script errors at 390 and 1440 pixels. Median archive filter updates took 33 ms in Chrome 158, 35 ms in WebKit 27.2 and 85 ms in Firefox 162. Timing started at the input event and included two animation frames. Each archive received six queries per viewport, including clearing the field.

Firefox showed noticeable scrolling pauses. Separating the desktop homepage backgrounds into their own layers reduced the mean interval between animation callbacks from 152 to 116 ms in Firefox. Chrome and WebKit stayed near 17 ms. For the comparison, each desktop homepage scrolled 50 pixels per frame for 40 frames, twice with each style, alternating the order. These headless measurements depend on the machine and rendering backend. They do not measure physical display refresh or real-device Safari performance.
