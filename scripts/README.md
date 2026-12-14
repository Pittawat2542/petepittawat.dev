# Scripts

This directory contains utility scripts for the project.

## Cover and hero images

`pnpm generate:content-images` exports the shared site cover, project/publication/talk
cards, and blog sharing images, then validates their dimensions. It also runs before
each build. All derivatives are 1200×630, with orientation corrected and colors
converted to sRGB. See [Sharp's resize documentation](https://sharp.pixelplumbing.com/api-resize/).

- `generate-site-cover.ts` exports `public/visual/site/home-cover.png` to the
  default sharing image, `public/home-og-image.jpeg`, using quality 94 and 4:4:4
  chroma sampling to preserve typography and colored edges.
- `generate-card-visuals.ts` composes SVG cards for projects,
  publications, talks, and blog listings. The first three have 16 fallback layouts each in
  `src/lib/card-visual/abstract.ts`. Project fallbacks feature circuit traces, publications
  use orbital curves, and talks use sound waves. Blog listings default to eight layouts
  per topic family from `src/lib/card-visual/blog-templates.ts`. Translations share
  the same card through their translation ID. An item’s seed selects its layout,
  palette, stripe angle, and background line opacity. The generator renders at twice
  the output resolution and writes quality 90 WebPs to `public/visual/cards/`.
  Each composition has a dark `.webp` and a `.light.webp` with brighter background
  colors and softer shadows. A native `<picture>` follows the browser’s color
  preference. Both variants are cached and validated independently.
  Legacy PNGs are ignored. Run `node scripts/generate-card-visuals.ts --export-svg`
  to inspect the SVGs in `output/card-visuals/<collection>/` without updating the
  public images or manifest.
- Draw each project in `src/content/projects/<year-title-slug>/illustration.svg`.
  Use the WebP basename without the theme suffix. Keep the 800 × 560 SVG
  transparent, self-contained and text-free. Show one small construction with
  rounded faces, cobalt edges, soft shadows and amber sparks. A lifted layer
  with dashed guides can help show how the pieces fit. Both themes share
  this artwork. The renderer adds the sky and drafting grid. Each unique tag
  and project type contributes a glow in its badge hue. The type selects four
  edge motifs from `projectMotifs` in `scripts/blog-decoration.ts`.
  Run `node scripts/generate-card-visuals.ts` to refresh cards and their manifest.
- For each talk, use `src/content/talks/<date-title-slug>/illustration.svg`
  with the same dimensions and transparent background as Projects. Start from
  the blue-hoodie character in the Application Week, PhD or visual novel drawing.
  Keep the stepped hair, browline glasses and white shoes. Draw light top faces,
  shaded left faces and a soft ground shadow. Use one pose and one action per
  talk. The renderer supplies tag glows, stepped waves and pixel symbols.
  The generator falls back to sound waves while a drawing is in progress.
  The content tests check for a distinct SVG with a `browline` group per talk.
- For each publication, use `src/content/publications/<year-title-slug>/illustration.svg`
  with the same transparent 800 × 560 canvas. Read the abstract and show one
  research idea on a floating clay island. Use rounded shapes, gradient shading
  and a soft shadow. Include the teenager with round glasses only when his
  action helps explain the idea. Adapt his clothing and props to the setting.
  The renderer supplies tag glows, an orbit and amber sparks. While a drawing is
  in progress the generator retains the orbital fallback. Content tests check
  for a distinct drawing per publication before release.
- Add a transparent 800 × 560 `src/content/blog/<translationId>/illustration.svg`
  for a custom card and article illustration. Both locales share the drawing.
  Card decorations draw from tag-specific motifs in `scripts/blog-decoration.ts`.
  Each tag contributes a soft glow and supplies a color for the motifs using
  the same hue as its badge in `src/lib/tag-hues.ts`.
  The translation key and sorted tags seed their placement. English tags take
  precedence when translations differ. The article and social layouts stay separate.
  The project skill `$blog-illustration` describes the visual conventions.
- `generate-og.ts` renders blog previews from `blog-og.css`, the site's brand and
  design tokens, topic colors, and local Fontsource fonts. It uses the shared
  illustration when available and the post's `coverImage` otherwise. Both use
  the same layout with a localized title and publication date, tags, wordmark and author.
  Section pages, the Thai homepage, the 404 page and each blog tag use the same
  renderer with illustrations selected in `scripts/page-artwork.ts`. The section
  SVGs in `src/assets/og/` adapt the Summit archive sketches, observatory,
  About portrait orbit and 404 planet for standalone use. Tags reuse content
  illustrations and default to the Topics constellation. Add section titles in
  `src/lib/page-og.ts`. Run `node scripts/generate-og.ts --pages-only` to update
  these previews without touching article images.
  Run `pnpm exec playwright install --only-shell chromium` once before generating
  new previews. A single offline Chromium page renders changed inputs. Cached
  builds skip launching Chromium. Changes to the embedded CSS, logo
  or fonts refresh all blog previews. If a title overflows, the build reports
  the title instead of publishing a clipped image.

Caches track source image bytes and metadata separately from the export version.
Replacing or removing source artwork regenerates its derivative on the next run.
Existing archive images retain their bytes and timestamps when only export
settings change; new items and changed artwork use the latest settings. Older
manifests are migrated by recording an input hash without re-exporting their
images. Increment `CONTENT_IMAGE_VERSION` in `content-image.ts` whenever export
settings change. To explicitly re-export an archive later, pass `--refresh` to
`scripts/generate-card-visuals.ts` or `scripts/generate-og.ts`.

### Refresh the site cover

```bash
# Print the art direction and exact copy, using current site metadata
pnpm prompt:site-cover

# After replacing the source PNG, export the production image
pnpm generate:site-cover
```

Use the printed prompt with the built-in image generation tool, supplying
the [Browline icon](../docs/brand/pete-icon.svg) as the brand reference. Review spelling,
thumbnail legibility, safe margins, and composition before saving the selected
image to `public/visual/site/home-cover.png`. Prefer a source at least 1200×630
in a 1.905:1 aspect ratio; the prompt requests 2400×1260 when available. Save the
actual prompt beside it as `home-cover.prompt.txt` for future revisions. The
current cover was generated using the built-in tool, with the original blue logo
beside the site wordmark, the theme “Research. Build. Understand.”, and a glass
orbital sculpture on a midnight navy backdrop.
Builds export the approved artwork locally. The source logo referenced by the
historical cover prompt is available in Git at `5e544a9:src/assets/images/logo.png`.

### Audit blog covers

Run `pnpm audit:blog-cover` to regenerate the local comparison gallery at
`.cache/blog-cover-audit/index.html`. Git ignores these generated previews.

For individual content covers, base the visual concept on the article, project,
paper, or talk rather than its first tag alone. Choose one recognizable subject,
use restrained lighting and a clear focal point, and keep important details within
the central safe area. Blog heroes have HTML titles over the left side, so keep
that area quiet and avoid duplicating their title in the image. Update blog and project drawings in
their respective `illustration.svg` files, then run `pnpm generate:content-images`.

Run `node --test scripts/content-image.test.ts` to check source-change
invalidation, skipping, fallback recovery, and output dimensions.

## `generate-favicons.sh`

Run `pnpm generate-favicons` with ImageMagick installed to rebuild the browser and app icons in `public/`. The sources are the [Browline icon](../docs/brand/pete-icon.svg) and the [transparent mark](../docs/brand/pete-mark.svg).

- Browsers use `favicon.svg` or the 16, 32, 48 and 64 px images bundled in `favicon.ico`. Safari uses `safari-pinned-tab.svg` as its mask.
- Apple devices use `apple-touch-icon.png` at 180 px. The manifest references the 192 and 512 px Android icons.
- Astro generates `/site.webmanifest` and `/browserconfig.xml` from the same `--pittawat-blue` as `BaseHead.astro`. The icon script only generates artwork.

## `update-dependencies.mjs`

Updates the project’s runtime and development dependencies.

### Behavior

- Discovers direct packages from `package.json` and upgrades them to stable releases.
- Updates TypeScript within its supported range and prints the Astro checker and ESLint parser peer requirements.
- Runs lint, the content tests, and the production build.

### Usage

```bash
pnpm update-deps
```

## `translate-blog-post.mjs`

Translates a blog post MDX source into its English or Thai sibling using NVIDIA NIM chat completions, then writes the translated file directly into `src/content/blog/en/` or `src/content/blog/th/`.

### Behavior

- Reads the full source MDX file, including frontmatter.
- Preserves MDX structure, imports, components, links, images, code fences, and metadata shape.
- Translates the title, excerpt, and reader-visible prose into the target language.
- Writes the translated sibling file directly.
- Skips the translation cleanly when the target file already exists, unless `--overwrite` is passed.
- Normalizes the source file first when needed by adding explicit `lang` and `translationId` metadata for bilingual pairing.
- Uses `routeSlug` plus language-specific internal slugs so English and Thai variants can share the same public route slug without Astro content ID collisions.
- Prints concise progress lines for source resolution, skip/write decisions, model request, and final output path.

### Requirements

- Create a `.env` file in the project root. You can start from `.env.example`.
- Required:
  - `NVIDIA_NIM_API_KEY`
- Optional:
  - `NVIDIA_NIM_MODEL` to override the default model.
  - `NVIDIA_NIM_API_URL` to override the chat completions endpoint.
  - `NVIDIA_NIM_TIMEOUT_MS` to override the request timeout in milliseconds.

### Usage

```bash
# Translate an English post into Thai
pnpm translate-blog-post -- src/content/blog/wisdom.mdx th

# Translate a Thai post into English
pnpm translate-blog-post -- src/content/blog/th/the-silicon-mind.mdx en

# Preview generated MDX without writing files
pnpm translate-blog-post -- src/content/blog/wisdom.mdx th --dry-run

# Replace an existing target translation
pnpm translate-blog-post -- src/content/blog/wisdom.mdx th --overwrite
```

### Default transport

- Endpoint: `https://integrate.api.nvidia.com/v1/chat/completions`
- Default model: `moonshotai/kimi-k2.6`
- Default timeout: `1800000` ms
- The script sends one `system` message with translation rules and one `user` message containing the full MDX source.
- The model is instructed to return a single JSON object with `title`, `excerpt`, and `bodyMdx`.
- The script automatically loads `.env` from the repo root before reading these settings.

### Output conventions

- Public URLs stay language-scoped:
  - English: `/blog/<route-slug>/`
  - Thai: `/th/blog/<route-slug>/`
- The translated file is stored as:
  - `src/content/blog/en/<route-slug>.mdx`
  - `src/content/blog/th/<route-slug>.mdx`
- The translated frontmatter uses:
  - `slug: '<route-slug>-en'` or `slug: '<route-slug>-th'`
  - `routeSlug: '<route-slug>'`
  - shared `translationId`
