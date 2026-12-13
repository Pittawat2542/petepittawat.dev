# Design Library

Run these commands from the repository root after installing the site dependencies.

| Command                                 | Purpose                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm docs:dev`                         | Open the development server at [127.0.0.1:4322](http://127.0.0.1:4322/).   |
| `pnpm docs:build`                       | Generate the static library in `docs/app/dist/`.                           |
| `pnpm docs:preview`                     | Serve that build at [127.0.0.1:4323](http://127.0.0.1:4323/).              |
| `pnpm docs:test`                        | Build and verify the library with Playwright Chromium or installed Chrome. |
| `pnpm exec astro check --root docs/app` | Check the library's Astro and TypeScript sources.                          |

The library has its own Astro root. Public site builds use the root project and exclude the library. Links in the philosophy and decision Markdown resolve inside the library. Open the app to follow them.

Use ⌘K or Ctrl+K for search. Arrow keys move through search results or adjacent detail pages. Escape closes a dialog. Copy the address to share a filter, example, device or comparison. Saved components and theme stay in the current browser origin. An old file URL cannot share its storage with localhost.

## Editing the library

- **Principles and decisions** — Edit [the philosophy](../design-philosophy.md) or [the decision log](../brand/README.md). Each level-two heading becomes a search result and table-of-contents entry. Add a numbered decision heading and link it from the pinned decisions. Use routes such as `/foundations/colors/`, `/components/Button/` and `/screens/home/`.
- **Foundations** — Add a stable ID, title, category and description in `src/catalog.ts`. Match the ID in `src/foundations/sections.html` and supply its gallery art in `src/Previews.tsx`. Add interactive behavior and styles in the foundation modules. Include the ID in `comparable` when there are two distinct versions. The token exporter measures the site's CSS at the requested reference width.
- **Components** — Register entries in `src/components/catalog.json`. Render the production component through the `@/components` alias. For examples that need site CSS or Astro, set `previewWidth` and add the example to `src/pages/preview/component/[id].astro`. Use `galleryWidth` when the detail page has separate controls. Interactive React examples live in `src/components` and share `PreviewControls.tsx`. Keep historical illustrations in `src/components/samples/<id>.html`. Form previews render both versions directly. Use a second HTML stage only for illustrative concepts without a live preview.
- **Sample content** — Select records in `src/components/records.ts` or `src/components/blogSamples.ts`. The card asset route derives artwork paths from the site’s visual specifications.
- **Screens** — Add a record to `src/screens/catalog.ts` with its route, category, summary, capture heights and component IDs in `parts`. Supply `<id>-390.jpg` and `<id>-1200.jpg` in [screen-previews](../screen-previews/) and render the screen body in `src/screens/mockup.js`. The screen route supplies the site navbar and footer. Reverse links come from `parts`. The menu has only a mobile capture.
- **Shared styles and assets** — Reuse the site tokens and [brand styles](../brand/). The app scopes component samples and uses isolated reference frames for screens and interactive foundations. Register any new frame assets in `src/pages/assets/[...path].ts`.

The catalog generates gallery and detail routes automatically. Keep existing IDs stable for bookmarks, add aliases for renamed components and update the coverage counts in `scripts/test-design-library.mjs` when the inventory changes.
