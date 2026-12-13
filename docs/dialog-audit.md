# Dialog audit and migration

13 December 2026

The public site and Design Library now use [core Dialog](../src/components/ui/core/dialog.tsx). The existing Radix implementation provides the shadcn-style composition interface. Radix handles the portal, focus trap, scroll lock, Escape, outside dismissal and exit lifecycle. [Shared styles](../src/styles/components/dialog-surface.css) set the backdrop, panel, viewport bounds and motion.

## What changed

| Use                                                   | Previous implementation                                       | Current implementation                                                                                                                                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Library navigation, search and filters                | Native Drawer with manual keyboard handling                   | [LibraryDialog](app/src/Controls.tsx) composes core and keeps the search query and collection selection across openings.                                                                                                                               |
| Foundation token export                               | HTML dialog and click handlers                                | [TokenDialog](app/src/foundations/TokenDialog.tsx) renders inside the specimen frame and receives the resolved CSS from the token generator.                                                                                                           |
| Dialog and card examples                              | A card-specific imitation for both                            | [DialogPreview](app/src/components/DialogPreview.tsx) demonstrates the default layout and uses the production card dialog for card examples.                                                                                                           |
| Site search                                           | Radix plus a second panel in SearchDialogContent              | [SearchModal](../src/components/layout/SearchModal.tsx) uses the core panel, body and footer directly. The previous catalog link redirects to SearchModal.                                                                                             |
| Projects, publications, talks and collection previews | Native dialog, duplicate cover markup and manual exit cleanup | [ListingDialog](../src/components/listing/ListingDialog.tsx) mounts one [CardDialog](../src/components/ui/cards/CardDialog.tsx) on demand and reuses the static card cover and [details template](../src/components/ui/cards/CardDetailsTemplate.tsx). |

## Composition

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">View details</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader closeLabel="Close details">
      <DialogTitle>Project details</DialogTitle>
    </DialogHeader>
    <DialogBody>
      <DialogDescription>Review the project and its resources.</DialogDescription>
    </DialogBody>
    <DialogFooter>{actions}</DialogFooter>
  </DialogContent>
</Dialog>
```

The header includes a standard Button. Use `closeLabel={false}` when supplying a custom `DialogClose asChild` action. Use `--dialog-width` for content that needs a larger panel.

## Runtime checks

- [Listing interactions](../scripts/verify-static-ui.js) cover keyboard activation, scroll lock, outside dismissal, focus return, direct links and publication deep links.
- [Site browser tests](../scripts/test-browser.mjs) cover reopening during exit and transferring focus between details and search.
- [Library tests](../scripts/test-design-library.mjs) cover long content, keyboard shortcuts, nested select dismissal, token export, theme and mobile layouts.
- The [build audit](../scripts/performance/audit-build.mjs) checks that initial listing JavaScript stays below 20 KiB gzipped and excludes React and Radix. Opening details for the first time requires a dynamic import.
