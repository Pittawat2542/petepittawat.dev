import { createGestureDetector, type Reaction } from './footer-gesture';

export function setupFooterEyes(link: HTMLAnchorElement) {
  const motion = matchMedia(
    '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)'
  );
  let detect = createGestureDetector();
  let lastBlink = -Infinity;
  let recovery: number | undefined;

  let visible = false;

  function recover() {
    link.classList.remove('tired', 'confused');
    recovery = undefined;
    detect = createGestureDetector();
  }
  function rest() {
    if (!link.classList.contains('awake')) return;
    window.clearTimeout(recovery);
    recover();

    link.classList.remove('awake', 'blink');
    for (const axis of ['lx', 'ly', 'rx', 'ry']) link.style.removeProperty('--' + axis);
  }
  function react(mood: Reaction) {
    window.clearTimeout(recovery);
    link.classList.remove('blink');
    link.classList.toggle('tired', mood === 'tired');
    link.classList.toggle('confused', mood === 'confused');
    recovery = window.setTimeout(recover, 1650);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const r = link.getBoundingClientRect();
    const unit = r.width / 124;
    // Center the gaze between the lens centers in the SVG viewBox.
    const x = (event.clientX - r.left) / unit - 72;
    const y = (event.clientY - r.top - r.height / 2) / unit + 0.5;
    if (Math.hypot(x, y) * unit > 100) {
      rest();
      return;
    }

    link.classList.add('awake');
    // Model depth to limit travel and let both pupils converge slightly up close.
    for (const [side, offset] of [
      ['l', 5.2],
      ['r', -5.2],
    ] as const) {
      const dx = x + offset;
      const depth = Math.hypot(dx, y, 34);
      link.style.setProperty('--' + side + 'x', (4 * dx) / depth + 'px');
      link.style.setProperty('--' + side + 'y', (3.2 * y) / depth + 'px');
    }
    const t = event.timeStamp;
    const mood = detect({ x: event.clientX, y: event.clientY, t });
    if (mood) react(mood);
  }
  // A direct hover can arrive before the intersection observer after a scroll.
  link.addEventListener('pointerenter', event => {
    if (
      event.pointerType !== 'mouse' ||
      !enabled() ||
      recovery !== undefined ||
      event.timeStamp - lastBlink <= 1400
    )
      return;
    lastBlink = event.timeStamp;
    link.classList.add('blink');
  });
  link.addEventListener('animationend', () => {
    link.classList.remove('blink');
  });
  function enabled() {
    return (
      !document.hidden &&
      motion.matches &&
      !document.documentElement.hasAttribute('data-motion-paused')
    );
  }
  function sync() {
    if (visible && enabled()) {
      document.addEventListener('pointermove', move);
    } else {
      document.removeEventListener('pointermove', move);
      link.classList.remove('blink');
      rest();
    }
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1)?.isIntersecting ?? false;
    sync();
  }).observe(link);
  motion.addEventListener('change', sync);
  document.addEventListener('site-motion-change', sync);
  document.addEventListener('visibilitychange', sync);
  document.documentElement.addEventListener('pointerleave', rest);
  window.addEventListener('blur', rest);
  window.addEventListener('scroll', rest);
}
