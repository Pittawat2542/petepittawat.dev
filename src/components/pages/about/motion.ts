function initAbout(page: HTMLElement, scene: SVGSVGElement, moon: HTMLButtonElement) {
  page.dataset['ready'] = '';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = page.querySelectorAll<HTMLButtonElement>('.sky-toggle');
  let paused = false;
  let flight: Animation | undefined;
  function setSpeed(rate: number) {
    // Changing duration would rewind the walk. Keep the clocks at their current phase.
    for (const motion of scene.getAnimations({ subtree: true })) {
      if (motion !== flight) motion.updatePlaybackRate(rate);
    }
  }
  const encounters: [string, number, Keyframe[]][] = [
    [
      'comet',
      2850,
      [
        { transform: 'translate(-20px,-34px)', opacity: 0 },
        { opacity: 1, offset: 0.16 },
        { opacity: 1, offset: 0.84 },
        { transform: 'translate(1200px,80px)', opacity: 0 },
      ],
    ],
    [
      'satellite',
      3900,
      [
        { transform: 'translate(896px,99px) rotate(26deg)', opacity: 0 },
        { opacity: 1, offset: 0.18 },
        { transform: 'translate(500px,8px) rotate(-8deg)', opacity: 1, offset: 0.5 },
        { opacity: 1, offset: 0.82 },
        { transform: 'translate(104px,87px) rotate(-42deg)', opacity: 0 },
      ],
    ],
    [
      'whale',
      3800,
      [
        { transform: 'translate(20px,18px)', opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { opacity: 1, offset: 0.7 },
        { transform: 'translate(-20px,-8px)', opacity: 0 },
      ],
    ],
    [
      'saucer',
      3200,
      [
        { transform: 'translate(120px,110px) rotate(-16deg)', opacity: 0, easing: 'ease-out' },
        {
          transform: 'translate(408px,66px) rotate(9deg)',
          opacity: 1,
          offset: 0.32,
          easing: 'ease-in-out',
        },
        {
          transform: 'translate(405px,49px) rotate(-5deg)',
          opacity: 1,
          offset: 0.53,
          easing: 'ease-in-out',
        },
        {
          transform: 'translate(418px,62px) rotate(0deg)',
          opacity: 1,
          offset: 0.73,
          easing: 'ease-in',
        },
        { transform: 'translate(928px,-30px) rotate(-14deg)', opacity: 0 },
      ],
    ],
  ];
  let nextEncounter = 0;
  function encounter() {
    if (paused || reduced.matches) return;
    flight?.cancel();
    setSpeed(0.2);
    const encounter = encounters[nextEncounter];
    if (!encounter) return;
    const [name, duration, frames] = encounter;
    nextEncounter = (nextEncounter + 1) % encounters.length;
    flight = scene.querySelector('.' + name)?.animate(frames, duration);
    if (!flight) return;
    flight.onfinish = () => {
      if (!moon.matches(':hover') || matchMedia('(hover:none)').matches) setSpeed(1);
    };
  }
  moon.onpointerenter = e => {
    if (e.pointerType === 'mouse') encounter();
  };
  moon.onpointerleave = e => {
    if (e.pointerType === 'mouse') setSpeed(1);
  };
  moon.onclick = e => {
    if (!e.detail || ('pointerType' in e && e.pointerType !== 'mouse')) encounter();
  };
  const targets = page.querySelectorAll('.scenery,.ship');
  for (const target of targets) {
    const hit = target.querySelector<SVGElement>('.planet-target,.hit');
    if (!hit) continue;
    const parent = target.closest('[aria-hidden]');
    parent?.removeAttribute('aria-hidden');
    hit.setAttribute('role', 'button');
    hit.setAttribute(
      'aria-label',
      target.matches('.ship')
        ? 'Animate rocket'
        : target.closest('[data-stop="3"]')
          ? 'Rotate compass'
          : 'Animate planet'
    );
    hit.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) toggle();
      }
    };
    function toggle() {
      if (!paused && !reduced.matches) target.classList.toggle('active');
    }
    hit.onpointerenter = e => {
      if (e.pointerType === 'mouse') target.classList.add('active');
    };
    hit.onpointerleave = e => {
      if (e.pointerType === 'mouse') target.classList.remove('active');
    };
    hit.onclick = e => {
      if (!('pointerType' in e) || e.pointerType !== 'mouse') toggle();
    };
  }
  function syncMotion() {
    page.toggleAttribute('data-paused', paused);
    controls.forEach(button => {
      button.hidden = reduced.matches;
      button.setAttribute('aria-pressed', String(paused));
    });
    moon.disabled = reduced.matches || paused;
    for (const hit of targets) {
      const button = hit.querySelector('[role=button]');
      if (!button) continue;
      button.setAttribute('tabindex', moon.disabled ? '-1' : '0');
      button.setAttribute('aria-disabled', String(moon.disabled));
    }
    if (reduced.matches) {
      flight?.cancel();
      flight = undefined;
    } else if (paused && flight?.playState === 'running') flight.pause();
    else if (!paused && flight?.playState === 'paused') flight.play();
  }
  controls.forEach(
    button =>
      (button.onclick = () => {
        paused = !paused;
        syncMotion();
      })
  );
  reduced.addEventListener('change', syncMotion);
  syncMotion();
  const observer = new IntersectionObserver(
    entries => {
      let delay = 0;
      for (const entry of entries) {
        if (entry.intersectionRatio < 0.25) continue;
        const row = entry.target as HTMLElement;
        if (!paused && !reduced.matches) {
          row.style.setProperty('--wait', delay + 'ms');
          row.classList.add('entered');
          delay += 600;
        }
        observer.unobserve(row);
      }
    },
    { threshold: 0.25 }
  );
  page.querySelectorAll('.transit li').forEach(row => {
    observer.observe(row);
  });
}
const page = document.querySelector<HTMLElement>('.about-page');
const scene = page?.querySelector<SVGSVGElement>('.panorama');
const moon = page?.querySelector<HTMLButtonElement>('.moonwalk');
if (page && scene && moon) initAbout(page, scene, moon);

// The stacked principles end at the book. The desktop orbit ends at Discover.
function connectJourney(page: HTMLElement) {
  const trail = page.querySelector<SVGSVGElement>('.story-path');
  const line = trail?.querySelector('path');
  const star = trail?.querySelector('g');
  const desktop = page.querySelector('.orrery article:nth-of-type(2) p');
  const stacked = page.querySelector('.orrery article:last-of-type svg');
  const beacon = page.querySelector('.transit li:first-child .beacon');
  if (!trail || !line || !star || !desktop || !stacked || !beacon) return;

  const compact = matchMedia('(max-width: 820px)');
  const draw = () => {
    const origin = trail.getBoundingClientRect();
    const from = (compact.matches ? stacked : desktop).getBoundingClientRect();
    const to = beacon.getBoundingClientRect();
    const x = from.left + from.width / 2 - origin.left;
    const y = from.bottom + 12 - origin.top;
    const end = to.left + to.width / 2 - origin.left;
    const bottom = to.top - origin.top;
    const bend = (bottom - y) * 0.6;
    line.setAttribute('d', `M${x} ${y} C${x} ${y + bend} ${end} ${bottom - bend} ${end} ${bottom}`);
    const point = line.getPointAtLength(line.getTotalLength() * 0.51);
    star.setAttribute('transform', `translate(${point.x} ${point.y})`);
  };
  const observer = new ResizeObserver(draw);
  for (const element of [page, desktop, stacked, beacon]) observer.observe(element);
  compact.addEventListener('change', draw);
}
if (page) connectJourney(page);
