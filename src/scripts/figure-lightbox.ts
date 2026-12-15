let pending = false;

// The library passes the preview document so the dialog can fill the parent viewport.
export function enableFigureLightbox(source: Document) {
  const thai = source.documentElement.lang === 'th';
  const expand = thai ? 'ขยายภาพ' : 'Enlarge image';
  source.querySelectorAll<HTMLAnchorElement>('.mdx-figure__link').forEach(link => {
    const image = link.querySelector('img');
    if (!image || link.hasAttribute('aria-haspopup')) return;
    const caption = link.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    const name = image.alt || caption;
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', name ? `${expand} — ${name}` : expand);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (pending || source.querySelector('.figure-lightbox')) return;
      pending = true;
      void import('@/components/mdx/FigureLightbox').then(
        ({ openFigure }) => {
          pending = false;
          if (link.isConnected && !source.querySelector('.figure-lightbox')) {
            openFigure(link, image, caption, thai, event.detail > 0);
          }
        },
        () => {
          pending = false;
          window.location.assign(link.href);
        }
      );
    });
  });
}
