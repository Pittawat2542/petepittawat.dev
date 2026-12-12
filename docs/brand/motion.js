// Offline specimens use the same tokens as the site. Only the preview clock changes.
(() => {
  const section = document.querySelector('#motion');
  const clock = section.querySelector('#slow-motion');
  const compare = section.querySelector('#play');
  const lanes = section.querySelector('#springs');
  const cases = section.querySelector('#motion-cases');
  const css = window.getComputedStyle(document.documentElement);
  const time = key => css.getPropertyValue('--motion-time-' + key).trim();
  const timing = (spring, duration) =>
    `--curve:var(--motion-spring-${spring});--time:var(--motion-duration-${duration})`;

  for (const [name, duration, description] of [
    ['settle', 'fast', 'No rebound'],
    ['default', 'normal', 'Light rebound'],
    ['accent', 'emphasized', 'Visible rebound'],
  ]) {
    lanes.insertAdjacentHTML(
      'beforeend',
      `
      <div class="spring-row" style="${timing(name, duration)}">
        <strong>${name}</strong><code>${time(duration)}</code>
        <span class="spring-track" aria-hidden="true"></span>
        <span>${description}</span>
      </div>`
    );
  }

  const icon = name => `<svg class="icon"><use href="#i-${name}" /></svg>`;
  const trigger = name => icon(name).replace('class="icon"', 'class="icon trigger"');
  const panel = '<b class="mini-panel"><i></i><i></i><i></i></b>';
  const samples = [
    [
      'Press & release',
      'Compress a button to 98% on press. Release back to full size.',
      'default',
      'normal',
      'press',
      '<b>Subscribe</b>',
    ],
    [
      'Link hover',
      'Move the arrow 3px on pointer hover. Keep the hit area still.',
      'default',
      'fast',
      'link',
      'Read more ' + icon('ArrowRight'),
    ],
    [
      'Switch',
      'Slide the thumb between stops. Update the value immediately.',
      'default',
      'normal',
      'switch',
      '<b></b>',
    ],
    [
      'Tabs & language',
      'Move the underline to the selected label. Swap content immediately.',
      'default',
      'normal',
      'tabs',
      '<span>EN</span><span>TH</span>',
    ],
    [
      'Filters & chips',
      'Confirm selection with a check and a change of color.',
      'settle',
      'fast',
      'chip',
      '<b>' + icon('Check') + ' Blog</b>',
    ],
    [
      'Disclosure',
      'Turn the chevron as details open. Keep the heading fixed.',
      'default',
      'normal',
      'details',
      'On this page ' + icon('ArrowRight'),
    ],
    [
      'Card preview',
      'Zoom the artwork 2% inside its frame on pointer hover.',
      'settle',
      'slow',
      'card',
      '<b>' + icon('Boxes') + '</b>',
    ],
    [
      'Menu & tooltip',
      'Open from the trigger edge. Close toward the same point.',
      'default',
      'normal',
      'menu',
      icon('Menu') + panel,
    ],
    [
      'Dialog & search',
      'Fade the backdrop and scale the panel from 98.5% at its center.',
      'settle',
      'normal',
      'dialog',
      trigger('Search') + panel,
    ],
    [
      'Mobile drawer',
      'Bring navigation in from its resting edge. Shorten the exit.',
      'settle',
      'slow',
      'drawer',
      trigger('Menu') + panel,
    ],
    [
      'Toast & back to top',
      'Rise 8px from the bottom edge. Announce status immediately.',
      'default',
      'normal',
      'toast',
      trigger('Copy') + '<b>' + icon('Check') + ' Copied</b>',
    ],
    [
      'Grouped results',
      'Offset the first three arrivals by 40ms. Skip delays while typing.',
      'settle',
      'fast',
      'results',
      panel,
    ],
    [
      'Page change',
      'Crossfade the article. Keep shared navigation in place.',
      'settle',
      'normal',
      'page',
      icon('BookOpen') + icon('FileCode2'),
    ],
    [
      'Save confirmation',
      'Give the bookmark one small rebound after a successful save.',
      'accent',
      'emphasized',
      'save',
      icon('Bookmark'),
    ],
    [
      'Reading progress',
      'Follow scroll position directly. Never overshoot the value.',
      'direct',
      null,
      'progress',
      '<b></b>',
    ],
    [
      'Keyboard focus',
      'Move the ring directly to the next control on Tab. Keep it visible.',
      'direct',
      null,
      'focus',
      '<b>' + icon('Search') + '</b><b>' + icon('Filter') + '</b>',
    ],
    [
      'Form validation',
      'Show the error next to the field immediately. Fade in the icon without shaking the form.',
      'settle',
      'fast',
      'validation',
      '<b>Email ' + icon('X') + '</b>',
    ],
    [
      'Loading',
      'Rotate at a constant rate while waiting. Keep the status visible until completion.',
      'linear',
      null,
      'loading',
      '<span class="idle">Load more</span><b class="busy">' + icon('RotateCcw') + ' Loading…</b>',
    ],
  ];
  for (const [title, description, spring, duration, key, art] of samples) {
    const exit =
      key === 'press'
        ? 'press'
        : ['menu', 'dialog', 'drawer', 'toast', 'results'].includes(key)
          ? 'fast'
          : duration;
    const label =
      key === 'loading'
        ? 'linear · 800ms per turn'
        : key === 'press'
          ? `default · ${time('press')} / ${time('normal')}`
          : duration
            ? `${spring} · ${time(duration)}${exit !== duration ? ' / ' + time(exit) : ''}`
            : 'direct · instant';
    cases.insertAdjacentHTML(
      'beforeend',
      `
      <button class="box" aria-pressed="false" style="${duration ? timing(spring, duration) : '--time:0ms;--curve:linear'};--exit:var(--motion-duration-${exit || 'fast'})">
        <span aria-hidden="true" class="mini ${key}">${art}</span>
        <strong>${title}</strong><code>${label}</code>
        <span>${description}</span>
      </button>`
    );
  }
  function toggle(button) {
    button.ariaPressed = String(button.ariaPressed !== 'true');
  }
  cases.onclick = event => {
    const button = event.target.closest('button');
    if (button) toggle(button);
  };
  compare.onclick = () => lanes.classList.toggle('across');
  clock.onclick = () => {
    toggle(clock);
    section.style.setProperty('--speed-factor', clock.ariaPressed === 'true' ? 4 : 1);
  };
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  function updateClock() {
    clock.disabled = preference.matches;
    clock.textContent = preference.matches ? 'Reduced motion' : '¼ speed';
  }
  preference.addEventListener('change', updateClock);
  updateClock();
})();
