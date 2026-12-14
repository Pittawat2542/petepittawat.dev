// Each library frame has its own theme, independent of operating system and saved preferences.
export function artworkMedia(dark: boolean) {
  return dark ? 'not all' : 'all';
}
export function syncArtwork(
  root: ParentNode = document,
  dark = !document.documentElement.classList.contains('light')
) {
  for (const source of root.querySelectorAll<HTMLSourceElement>('picture source'))
    source.media = artworkMedia(dark);
}
