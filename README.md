# petepittawat.dev

Personal website and blog of **Pittawat Taveekitworachai** — showcasing research, publications, talks, projects, and bilingual technical writing.

- **Live site**: [petepittawat.dev](https://petepittawat.dev)

## Tech stack

- **Framework**: Astro 7 with static generation, Content Collections, MDX, and minimal React 19 islands
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties (`src/styles/brand.css`, `src/styles/tokens.css`), and accessible primitives (`@radix-ui/react-dialog`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, `@radix-ui/react-tooltip`, `lucide-react`)
- **Tooling**: Node.js `>=26.13.1`, pnpm `12.21.0`, ESLint 10, Prettier, Playwright, Sharp, Husky + `lint-staged`

## Prerequisites

- **Node.js `>=26.13.1`** (matches `.nvmrc` / `package.json` `engines`)
- **pnpm `12.21.0`** (`corepack enable` or `npm install -g pnpm@12.21.0`)

## Getting started

```bash
pnpm install
pnpm dev          # Start local dev server (http://localhost:4321)
pnpm build        # Run prebuild image sync/validation, astro check, astro build, and build audit
pnpm preview      # Preview dist/ locally
```

## Development commands

| Command                        | Description                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `pnpm dev` / `pnpm start`      | Start the Astro development server                                                 |
| `pnpm dev:clean`               | Clear `dist/`, `.astro/`, and `node_modules/.astro`, then start dev                |
| `pnpm build`                   | Run `astro check`, `astro build`, and `scripts/performance/audit-build.mjs`        |
| `pnpm preview`                 | Preview the production build locally                                               |
| `pnpm lint`                    | Run `eslint .`, `astro check`, and `tsc --noEmit`                                  |
| `pnpm lint:fix`                | Run `eslint . --fix`                                                               |
| `pnpm format`                  | Format files with Prettier                                                         |
| `pnpm format:check`            | Verify formatting with Prettier                                                    |
| `pnpm type-check`              | Run `tsc --noEmit`                                                                 |
| `pnpm test:content`            | Run `node --test` over `scripts/**/*.test.{ts,mjs}` and `src/**/*.test.ts`         |
| `pnpm test:browser`            | Run Playwright browser integration tests (`scripts/test-browser.mjs`)              |
| `pnpm generate:content-images` | Generate and validate site cover, card visuals, and OG images                      |
| `pnpm validate:cover-assets`   | Validate generated cover and OG image dimensions                                   |
| `pnpm audit:performance`       | Run the build output audit (`scripts/performance/audit-build.mjs`)                 |
| `pnpm translate-blog-post`     | Translate an MDX blog post (`en` ↔ `th`) via NVIDIA NIM (`scripts/README.md`)      |
| `pnpm generate-favicons`       | Regenerate favicons from `docs/brand/pete-icon.svg` and `docs/brand/pete-mark.svg` |
| `pnpm clean`                   | Remove `dist/`, `.astro/`, and `node_modules/.astro`                               |

## Project structure

```text
petepittawat.dev/
├── docs/                       # Brand & design documentation (brand/, design-philosophy.md, etc.)
├── public/                     # Static assets, favicons, service worker (sw.js), generated card/OG assets
├── scripts/                    # Asset generation, build audit, translation CLI, and browser test suites
├── src/
│   ├── assets/                 # Site artwork and editorial illustrations
│   ├── components/             # Astro & React UI components, layout chrome, listing controls, search
│   ├── content/                # Content Collections: blog/{en,th}/, projects/, publications/, talks/
│   ├── content.config.ts       # Astro Content Collections schemas and loaders
│   ├── data/                   # Canonical site copy, navigation, social links, academic service JSON
│   ├── layouts/                # BaseLayout, ListingLayout, BlogPost
│   ├── lib/                    # Shared domain logic, search/listing/locale/OG/series helpers & tests
│   ├── pages/                  # Routes (/, /th/, /about/, /blog/, /projects/, /publications/, /talks/, /tags/, /series/, /rss.xml, /search.json)
│   ├── scripts/                # Client-side progressive enhancement modules
│   └── styles/                 # Brand tokens, Tailwind v4 base/utilities, component stylesheets, CSS architecture tests
├── astro.config.mjs            # Astro configuration
├── eslint.config.js            # ESLint flat config
└── tsconfig.json               # Strict TypeScript config
```

## Content & docs

- **Blog posts**: Stored under `src/content/blog/en/` and `src/content/blog/th/` as `.mdx` files matching the schema in [src/content.config.ts](./src/content.config.ts). Posts with matching `translationId` link across locales; set `draft: true` for unlisted preview builds.
- **Structured collections**: Projects (`src/content/projects/projects.json`), publications (`src/content/publications/publications.json`), talks (`src/content/talks/talks.json`), and academic services (`src/data/services/academic.json`).
- **Design & editorial guides**:
  - [docs/brand/README.md](./docs/brand/README.md) — Identity, palette, and typography tokens
  - [docs/design-philosophy.md](./docs/design-philosophy.md) — Core layout and aesthetic principles
  - [docs/frontend-style-architecture.md](./docs/frontend-style-architecture.md) — Styling rules and layer conventions
  - [docs/i18n-content-guidelines.md](./docs/i18n-content-guidelines.md) — Bilingual EN/TH conventions
  - [docs/performance.md](./docs/performance.md) — Asset and runtime performance budgets
  - [scripts/README.md](./scripts/README.md) — Image pipeline, favicons, and translation script docs

## Environment variables

See [.env.example](./.env.example) for optional configuration:

- `NVIDIA_NIM_API_KEY`, `NVIDIA_NIM_MODEL`, `NVIDIA_NIM_API_URL` (used only by `pnpm translate-blog-post`)
- `PUBLIC_TWITTER_HANDLE` (optional metadata handle)
- `PUBLIC_GOOGLE_ANALYTICS_ID`, `PUBLIC_PLAUSIBLE_DOMAIN` (optional analytics)

## Verification & deployment

Every UI or script change should pass:

```bash
pnpm format:check
pnpm lint
pnpm test:content
pnpm build
pnpm test:browser
```

Deployments run via GitHub Actions ([.github/workflows/deploy.yml](./.github/workflows/deploy.yml)), publishing `dist/` to GitHub Pages with `.github/actions/build-site/action.yml` caching generated OG assets and running the full build audit. Visual regression checks run via [.github/workflows/regression.yml](./.github/workflows/regression.yml).

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE).
