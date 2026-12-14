/** Shared by build-rendered cards and their browser presentation updates. */
export const featuredClasses = {
  card: 'media-card--featured',
  blogCard: 'blog-card--featured-essay',
  blogItem: 'latest-blog__featured-item',
  blogFooter: 'blog-card__footer--editorial-note',
} as const;

export function updateCardPresentation(node: HTMLElement, featured: boolean) {
  if (node.dataset['featured'] === String(featured)) return;
  node.dataset['featured'] = String(featured);
  const card = node.querySelector<HTMLElement>('.media-card');
  card?.classList.toggle(featuredClasses.card, featured);
  if (card?.classList.contains('blog-card')) {
    card.classList.toggle(featuredClasses.blogCard, featured);
    node.classList.toggle(featuredClasses.blogItem, featured);
    card
      .querySelector('.media-card__footer')
      ?.classList.toggle(featuredClasses.blogFooter, featured);
  }
}
