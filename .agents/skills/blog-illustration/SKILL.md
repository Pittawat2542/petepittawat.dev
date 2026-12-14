---
name: blog-illustration
description: Draw or revise story-specific editorial SVGs for petepittawat.dev blog posts and verify their article, BlogCard, and localized social images. Use for blog artwork and cover requests.
---

## Choose the metaphor

Read the requested post in `src/content/blog/{en,th}/`. For external posts, use the linked essay when accessible and distinguish the local excerpt from the full text. Identify the argument in one sentence. Consider two or three concrete scenes and choose one whose action or relationship conveys that argument at thumbnail size.

Use `translationId` (or the post slug when absent) as the shared asset directory. Inspect existing art before revising it. Keep the existing `coverImage` for legacy consumers. No extra frontmatter is needed.

## Draw the source

Write `src/content/blog/<translationId>/illustration.svg`. Use the neighboring examples as visual references.

- `the-common-language-of-knowledge` connects disciplines above an open book.
- `agentic-workflows` places an agent among tools and feedback arrows.
- `dogfooding` shows the maker using a product bearing its own paw print.

Use a transparent, self-contained SVG with width 800, height 560 and viewBox `0 0 800 560`. Start with the svg element so the generator can nest it. Keep definition IDs local and avoid the reserved background ID `sky`. Use paths and shapes without embedded text, external resources, scripts or raster images.

Keep a strong central silhouette. Try rounded cobalt outlines of 4–6 units, pale blue gradients for physical surfaces, 2–3 unit orbital strokes, and sparse amber sparks. Use teal and violet to distinguish secondary details. Leave room around the edges for the card badge and fade. The renderer supplies the sky, stars, title and byline. Keep the illustration legible on a plain article background too.

Card backgrounds use tag-specific motifs from `scripts/blog-decoration.ts`. Leave the outer sides of the composition open for those marks. The English tags, when available, and translation key seed one layout for both themes and languages. When a new category needs distinctive marks, add centered motifs there and check their placement against the main subject. Keep card decoration separate from article and social art.

## Verify the result

- Preview with `node scripts/generate-card-visuals.ts --export-svg` and inspect both modes in `output/card-visuals/blog/`.
- Run `pnpm run generate:content-images` to produce and validate the WebPs, localized PNGs and manifests. Inspect `public/visual/cards/blog/` and `public/og/blog/{en,th}/` at thumbnail size. Check Thai glyphs and line breaks. Confirm unrelated assets remain unchanged.
- Inspect the article and listing on mobile and desktop. Check the featured and standard card crops, the badge and the fade. Preserve compact cards as text-only. External cards keep their original destinations.
- Run `pnpm run test:content` and check the diff. Include the SVG, generated variants and manifest updates together.
