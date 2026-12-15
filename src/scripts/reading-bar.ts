export function initReadingBar(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>('.reading-bar');
  const outline = root.querySelector<HTMLDetailsElement>('.toc-root details');
  const article = root.querySelector<HTMLElement>('#post-article');
  const menu = bar?.querySelector('details');
  const list = menu?.querySelector('ul');
  const label = menu?.querySelector<HTMLElement>('[data-current]');
  const sizes = bar?.querySelectorAll<HTMLButtonElement>('[data-reading-size]');
  if (!bar || !outline || !article || !menu || !list || !label || !sizes?.length) return;
  if (bar.dataset['readingBarInit'] === 'true') return;
  bar.dataset['readingBarInit'] = 'true';
  const links = Array.from(outline.querySelectorAll<HTMLAnchorElement>('a[data-heading-id]'));

  const targets = Array.from(list.querySelectorAll<HTMLAnchorElement>('a[data-heading-id]')).map(
    link => ({ link, heading: document.getElementById(link.dataset['headingId'] ?? '') })
  );
  // Legacy remote photos have no intrinsic dimensions until they load.
  // Preserve an explicit fragment jump only until the reader takes over.
  let destination: HTMLElement | null = null;
  const release = (event: Event) => {
    if (event.target instanceof Node && menu.contains(event.target) && event.type !== 'wheel')
      return;
    destination = null;
  };
  const followFragment = () => {
    destination = targets.find(({ link }) => link.hash === window.location.hash)?.heading ?? null;
  };
  window.addEventListener('hashchange', followFragment);
  followFragment();
  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown'])
    window.addEventListener(event, release, { passive: true });
  // Anchor after layout settles, including images decoded before their load event.
  const resize = new ResizeObserver(() => {
    if (destination) destination.scrollIntoView({ behavior: 'instant' });
  });
  resize.observe(article);
  outline
    .querySelector('summary')
    ?.addEventListener('click', event => outline.toggleAttribute('data-motion', event.detail > 0));
  bar.hidden = false;
  let previous = -1;
  const update = () => {
    const top = parseFloat(window.getComputedStyle(bar).top) || 0;
    const bottom = top + bar.offsetHeight;
    const pinned =
      outline.getBoundingClientRect().bottom <= top &&
      article.getBoundingClientRect().bottom > bottom;
    let index = targets.length - 1;
    while (index > 0) {
      const heading = targets[index]?.heading;
      if (heading && heading.getBoundingClientRect().top <= bottom + 48) break;
      index--;
    }
    bar.classList.toggle('pinned', pinned);
    if (!pinned) menu.open = false;
    if (index === previous) return;
    previous = index;
    label.textContent =
      targets[index]?.link.querySelector('[data-heading-label]')?.textContent ??
      targets[index]?.link.textContent ??
      '';
    const mark = (link: HTMLAnchorElement, active: boolean) => {
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    };
    targets.forEach(({ link }, i) => {
      mark(link, i === index);
    });
    links.forEach(link => {
      mark(link, link.dataset['headingId'] === targets[index]?.link.dataset['headingId']);
    });
  };
  let frame = 0;
  const schedule = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  const observer = new ResizeObserver(schedule);
  observer.observe(root);
  observer.observe(outline);
  document.addEventListener('click', event => {
    if (
      event.target instanceof Element &&
      (!menu.contains(event.target) || event.target.closest('a'))
    )
      menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget))
      menu.open = false;
  });
  for (const size of sizes) {
    size.addEventListener('click', () => {
      if (size.getAttribute('aria-pressed') === 'true') return;
      const barBottom = bar.getBoundingClientRect().bottom;
      const anchor = Array.from(article.children).find(
        el => el.getBoundingClientRect().bottom > barBottom
      );
      const before = anchor?.getBoundingClientRect().top;
      article.classList.toggle('large', size.dataset['readingSize'] === 'large');
      for (const option of sizes) option.setAttribute('aria-pressed', String(option === size));
      if (anchor && before !== undefined)
        window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
      schedule();
    });
  }
  update();
}
