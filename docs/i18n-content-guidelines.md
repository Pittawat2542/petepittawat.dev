# i18n Content Guidelines

## Non-blog canonical copy

- Canonical site copy (English and Thai navigation, footer, home headings, article notices, and listing metadata) lives in `src/data/site/copy.ts`.
- English is the authored primary source; bilingual homepages (`/` and `/th/`) and blog article notices consume `getSiteCopy(locale)`.

## Blog translation conventions

- Keep `lang` on every blog post frontmatter entry.
- Keep `translationId` as the durable mapping key between localized variants.
- Language switching is only supported on individual blog posts that have both language variants.
- Posts without a sibling translation stay single-language and should not render translation controls.
- Treat English as the canonical source text for future scripted translation unless a post is intentionally Thai-first.
- Localized `title`, `excerpt`, and `slug` may differ by language.
- The pairing key is `translationId`, not filename similarity.

## Recommended structure going forward

- All blog posts should live under `src/content/blog/en/` or `src/content/blog/th/`.
- Root-level `src/content/blog/*.mdx` files are considered legacy drift and should be migrated rather than extended.
- Every bilingual pair should keep the same `translationId` and `routeSlug`.
- Use locale-specific internal slugs such as `<route-slug>-en` and `<route-slug>-th` to avoid Astro content ID collisions.
- Local asset references in frontmatter or MDX imports should be written relative to the locale folder, for example `../my-post/cover.jpeg`.
