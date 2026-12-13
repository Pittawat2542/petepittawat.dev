document.querySelector('.utility-footer .up').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();

  const animate =
    event.detail > 0 &&
    matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    !document.querySelector('#pause:checked');

  if (animate) {
    const arrow = event.currentTarget.querySelector('svg');
    arrow.getAnimations().forEach(animation => animation.cancel());
    arrow.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-5px)', offset: 0.4 },
        { transform: 'translateY(0)' },
      ],
      { duration: 240, easing: 'ease-out' }
    );
  }

  const start =
    document.querySelector('.mast .logo') ??
    document.querySelector('.review a[aria-current="true"]');
  start.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'instant' });
});
