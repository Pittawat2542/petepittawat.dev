// This file is bundled by Astro and loaded directly by the offline design previews.
const browlineMotion = (() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const turnDuration = 360;

  // Sample one cycle of a damped spring. Normalizing at the second turning
  // point gives an exact landing with zero velocity after a single rebound.
  function springEasing() {
    const damping = 0.9;
    const cycle = 2 * Math.PI;
    const intervals = 48;
    const response = t => 1 - Math.exp(-damping * t) * (Math.cos(t) + damping * Math.sin(t));
    const stops = Array.from({ length: intervals + 1 }, (_, i) =>
      (response((cycle * i) / intervals) / response(cycle)).toFixed(4)
    );
    return `linear(${stops.join(',')})`;
  }
  const spring = springEasing();
  const turnTransition = `${turnDuration}ms ${spring}`;

  function playLogo(logo) {
    if (reducedMotion.matches || logo.classList.contains('initials')) return;
    const letters = logo.querySelectorAll('.letter');
    if (letters[0].getAnimations().length) return;

    // Keep the stems apart through the fast part of the turn. The bridge
    // closes while the two Ps are settling back from the overshoot.
    const split = 220;
    const turn = split + 300;
    const join = turn + 120;
    const duration = turn + turnDuration;
    const at = ms => ({ offset: ms / duration, easing: spring });
    const timing = { duration, id: 'pete-logo' };
    letters.forEach((letter, index) => {
      const side = index ? 1 : -1;
      const center = `${(-side * logo.dataset.step) / 2}px`;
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
    if (!reducedMotion.matches) return;
    for (const animation of document.getAnimations()) {
      if (animation.id === 'pete-logo') animation.cancel();
    }
  });

  function bindLogo(trigger, logo) {
    trigger.addEventListener('pointerenter', () => playLogo(logo));
    trigger.addEventListener('focus', () => {
      if (trigger.matches(':focus-visible')) playLogo(logo);
    });
  }

  return { bindLogo, playLogo, reducedMotion, turnTransition };
})();

for (const link of document.querySelectorAll('.site-logo-link')) {
  browlineMotion.bindLogo(link, link.querySelector('.site-logo'));
}
