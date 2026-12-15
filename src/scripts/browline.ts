const browlineMotion = (() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const turnDuration = 360;

  // Sample one cycle of a damped spring. Normalizing at the second turning
  // point gives an exact landing with zero velocity after a single rebound.
  function springEasing() {
    const damping = 0.9;
    const cycle = 2 * Math.PI;
    const intervals = 48;
    const response = (t: number) =>
      1 - Math.exp(-damping * t) * (Math.cos(t) + damping * Math.sin(t));
    const stops = Array.from({ length: intervals + 1 }, (_, i) =>
      (response((cycle * i) / intervals) / response(cycle)).toFixed(4)
    );
    return `linear(${stops.join(',')})`;
  }
  const spring = springEasing();

  function cancelLogoAnimations() {
    for (const animation of document.getAnimations()) {
      if (animation.id === 'pete-logo') animation.cancel();
    }
  }

  function playLogo(logo: HTMLElement | null) {
    if (
      !logo ||
      reducedMotion.matches ||
      document.documentElement.hasAttribute('data-motion-paused') ||
      logo.classList.contains('initials')
    )
      return;
    const letters = logo.querySelectorAll<HTMLElement>('.letter');
    if (!letters.length || letters[0]?.getAnimations().length) return;

    // Keep the stems apart through the fast part of the turn. The bridge
    // closes while the two Ps are settling back from the overshoot.
    const split = 220;
    const turn = split + 300;
    const join = turn + 120;
    const duration = turn + turnDuration;
    const step = Number(logo.dataset['step']) || 0;
    const at = (ms: number) => ({ offset: ms / duration, easing: spring });
    const timing: KeyframeAnimationOptions = { duration, id: 'pete-logo' };
    letters.forEach((letter, index) => {
      const side = index ? 1 : -1;
      const center = `${(-side * step) / 2}px`;
      const apart = `${side * 8}px`;
      // Shift both pivots to the bridge so the joined frame rebounds in one piece.
      const bridge = `calc(50% + ${center}) 50%`;
      letter.style.transformBox = 'fill-box';
      letter.style.transformOrigin = 'center';
      letter.animate(
        [
          { ...at(0), translate: center, rotate: '-90deg', scale: '0.72' },
          { ...at(split), translate: center, scale: '1' },
          { ...at(turn), translate: apart, rotate: '-90deg', scale: '0.9' },
          { ...at(join), translate: apart, scale: '0.9', transformOrigin: 'center' },
          { ...at(join + 160), transformOrigin: bridge },
          { offset: 1, translate: '0px', rotate: '0deg', scale: '1', transformOrigin: bridge },
        ],
        timing
      );
    });
    logo.querySelector('.guides')?.animate({ opacity: [0, 0, 0, 0, 1] }, timing);
  }

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) cancelLogoAnimations();
  });
  document.addEventListener('site-motion-change', () => {
    if (document.documentElement.hasAttribute('data-motion-paused')) cancelLogoAnimations();
  });

  function bindLogo(trigger: HTMLElement, logo: HTMLElement | null) {
    if (!logo) return;
    trigger.addEventListener('pointerenter', () => {
      playLogo(logo);
    });
    trigger.addEventListener('focus', () => {
      if (trigger.matches(':focus-visible')) playLogo(logo);
    });
  }

  return { bindLogo, playLogo };
})();

for (const link of document.querySelectorAll<HTMLElement>('.site-logo-link')) {
  browlineMotion.bindLogo(link, link.querySelector<HTMLElement>('.site-logo'));
}
