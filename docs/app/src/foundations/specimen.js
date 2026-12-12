/* global browlineMotion, peteBrand, getComputedStyle, URLSearchParams, location, URL, Blob */
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const dialog = $('#export');
const toast = $('#toast');

const params = new URLSearchParams(location.search);
const state = {
  version: params.get('mode') === 'current' ? 'current' : 'new',
  size: params.get('device') === 'mobile' ? 'mobile' : 'desktop',
  lang: params.get('lang') === 'th' ? 'th' : 'en',
  format: params.get('format') === 'rgb' ? 'rgb' : 'hex',
};
const dark = params.has('dark');
for (const section of all('main > section')) section.hidden = section.id !== params.get('id');

dialog.querySelector('button').onclick = () => dialog.close();
dialog.onclick = e => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    dialog.close();
};
let toastTimer;
function notify(message) {
  toast.textContent = message;
  if (!toast.matches(':popover-open')) toast.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidePopover(), 1850);
}
async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement('textarea');
    const focused = document.activeElement;
    field.value = value;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    (dialog.open ? dialog : document.body).append(field);
    field.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      /* Use manual copy below. */
    }
    field.remove();
    focused?.focus({ preventScroll: true });
    if (!ok) {
      window.prompt('Copy the selected value', value);
      return;
    }
  }
  notify(message);
}
const probe = document.createElement('span');
probe.style.cssText = 'position:fixed;visibility:hidden;left:0;top:0;pointer-events:none;';
document.body.append(probe);
// Resolve the site's media queries at the selected frame width.
function tokenFrame(width) {
  const reference = document.createElement('iframe');
  reference.width = width;
  reference.setAttribute('aria-hidden', 'true');
  reference.tabIndex = -1;
  reference.style.cssText =
    'position:fixed;visibility:hidden;inset:0;border:0;height:1px;pointer-events:none';
  reference.srcdoc = '<!doctype html><link rel="stylesheet" href="/assets/src/styles/tokens.css">';
  reference.onload = () => {
    if (state.version === 'current') refresh();
  };
  document.body.append(reference);
  return reference;
}
const references = { desktop: tokenFrame(1200), mobile: tokenFrame(390) };
const css = getComputedStyle(root);
const token = key => css.getPropertyValue('--' + key).trim();
const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
// Resolve alpha colors over the site canvas so each displayed swatch has a single copyable value.
function color(key) {
  for (const k of ['color-canvas', key]) {
    probe.style.color = 'var(--' + k + ')';
    context.fillStyle = getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);
  }
  return (
    '#' +
    [...context.getImageData(0, 0, 1, 1).data]
      .slice(0, 3)
      .map(n => n.toString(16).padStart(2, '0'))
      .join('')
  );
}
function channels(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .map(n => parseInt(n, 16));
}
function format(hex) {
  return state.format === 'rgb' ? 'rgb(' + channels(hex).join(' ') + ')' : hex.toUpperCase();
}
function luminance(value) {
  const [r, g, b] = channels(value)
    .map(c => c / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const l1 = luminance(a),
    l2 = luminance(b);
  return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2) + ':1';
}
const pittawatColors = {
  primary: 'Pittawat Blue',
  mint: 'Pittawat Mint',
  violet: 'Pittawat Violet',
  amber: 'Pittawat Amber',
  cyan: 'Pittawat Cyan',
  gold: 'Pittawat Gold',
  rose: 'Pittawat Rose',
  red: 'Pittawat Red',
};
const colorRoles = {
  primary: 'Primary',
  'primary-variant': 'Primary variant',
  secondary: 'Secondary',
  'secondary-variant': 'Secondary variant',
  background: 'Background',
  'secondary-background': 'Secondary background',
  surface: 'Surface',
  error: 'Error',
  warning: 'Warning',
  success: 'Success',
};
// The site has fewer roles than the redesign and always uses its dark theme.
const sitePairs = {
  primary: ['primary', 'primary-foreground'],
  'primary-variant': ['color-primary-hover', 'primary-foreground'],
  secondary: ['brand-secondary', 'brand-on-secondary'],
  'secondary-variant': ['brand-secondary-variant', 'brand-on-secondary-variant'],
  error: ['destructive', 'destructive-foreground'],
  background: ['background', 'foreground'],
  'secondary-background': ['color-surface-raised', 'text-primary'],
  surface: ['color-surface', 'text-primary'],
};
function palette(current) {
  const colors = {};
  for (const role of Object.keys(current ? sitePairs : colorRoles)) {
    const [fill, text] = current ? sitePairs[role] : ['brand-' + role, 'brand-on-' + role];
    colors[role] = color(fill);
    colors['on-' + role] = color(text);
  }
  const roles = {
    ink: current ? 'text-primary' : 'brand-on-background',
    body: current ? 'text-secondary' : 'brand-body',
    muted: current ? 'text-muted' : 'brand-muted',
    border: current ? 'border-default' : 'brand-border',
    link: current ? 'color-accent-primary' : 'brand-link',
    focus: current ? 'color-accent-primary' : 'brand-focus',
    selection: current ? 'surface-selected' : 'brand-selection',
    'on-selection': current ? 'color-accent-primary' : 'brand-on-selection',
    mint: current ? 'color-accent-mint' : 'mint',
    violet: current ? 'color-accent-violet' : 'violet',
    amber: current ? 'color-accent-warm' : 'amber',
    cyan: current ? 'color-accent-cyan' : 'cyan',
    gold: current ? 'color-accent-gold' : 'gold',
    rose: current ? 'color-accent-rose' : 'rose',
    red: 'pittawat-red',
  };
  for (const [role, key] of Object.entries(roles)) colors[role] = color(key);
  if (!current) {
    for (const role of ['secondary', 'error', 'warning', 'success']) {
      colors[role + '-text'] = color(role + '-text');
      colors[role + '-wash'] = color(role + '-wash');
    }
  }
  // Retain the original export names for existing consumers.
  colors.canvas = colors.background;
  colors.hover = colors['primary-variant'];
  return colors;
}
function colorButton(name, hex) {
  const button = document.createElement('button');
  const value = format(hex);
  button.setAttribute('aria-label', 'Copy ' + name + ' ' + value);
  button.title = 'Copy ' + value;
  button.onclick = () => copy(value, 'Copied ' + value);
  return button;
}
function showColors(colors, current) {
  $('#color-milestone').hidden = current;
  root.classList.toggle('rgb', state.format === 'rgb');
  const icon = '<svg class="icon" aria-hidden="true"><use href="#i-Copy"/></svg>';
  $('#roles').replaceChildren(
    ...Object.keys(current ? sitePairs : colorRoles).map(key => {
      const name = colorRoles[key];
      const fill = colors[key];
      const text = colors['on-' + key];
      const contrast = ratio(text, fill);
      const pair = document.createElement('div');
      pair.className = 'color-pair box';
      pair.style.setProperty('--paint', fill);
      pair.style.setProperty('--on-paint', text);
      const background = colorButton(name, fill);
      background.className = 'color-fill';
      background.innerHTML =
        '<span><b>' + name + '</b><code>' + format(fill) + '</code></span>' + icon;
      const foreground = colorButton('text on ' + name, text);
      foreground.className = 'color-text';
      foreground.setAttribute('aria-description', 'Contrast ' + contrast);
      foreground.innerHTML =
        '<span>Text <code>' + format(text) + '</code></span><small>' + contrast + '</small>';
      pair.append(background, foreground);
      return pair;
    })
  );
  const labels = {
    ink: 'Ink',
    body: 'Body',
    muted: 'Muted',
    border: 'Border',
    link: 'Link & focus',
    selection: 'Selection',
  };
  for (const [id, names] of [
    ['#neutral', labels],
    ['#accent', pittawatColors],
  ]) {
    $(id).replaceChildren(
      ...Object.entries(names).map(([key, name]) => {
        const b = colorButton(name, colors[key]);
        b.style.setProperty('--paint', colors[key]);
        b.innerHTML =
          '<span class="paint"></span><b>' +
          name +
          '</b><code>' +
          format(colors[key]) +
          '</code>' +
          icon;
        return b;
      })
    );
  }
  $('#contrast').innerHTML = [
    ['Body on background', 'body', 'background'],
    ['Muted on surface', 'muted', 'surface'],
    ['Link on selection', 'on-selection', 'selection'],
  ]
    .map(
      ([label, f, b]) =>
        '<div><b aria-hidden="true" style="color:' +
        colors[f] +
        ';background:' +
        colors[b] +
        '">Aa</b><span><strong>' +
        label +
        '</strong><code>' +
        ratio(colors[f], colors[b]) +
        '</code></span></div>'
    )
    .join('');
  $('#palette-info').textContent = current
    ? 'Site colors on navy. Select a fill or its text color to copy it.'
    : 'Action and status colors stay the same in both themes. Select a fill or its text color to copy it.';
}

$('#p-browline').setAttribute('d', peteBrand.path);
$('.sample-mark').outerHTML = peteBrand.motionIcon('sample-mark');
const letters = $('#letters');
letters.style.setProperty('--logo-turn', browlineMotion.turnTransition);
const logoHint = $('#logo-info').textContent;
browlineMotion.bindLogo($('#play-logo'), letters);
browlineMotion.bindLogo($('#pete-blue'), letters);
$('.logo-samples strong').onpointerenter = () => browlineMotion.playLogo($('.sample-mark'));
function stopLogo() {
  for (const animation of letters.getAnimations({ subtree: true })) animation.cancel();
}
function showInitials(initials) {
  letters.classList.toggle('initials', initials);
  $('#turn span').textContent = initials ? 'Form glasses' : 'Show initials';
}
$('#turn').onclick = () => {
  // Let CSS reverse a manual turn if the button is pressed again.
  if (letters.getAnimations({ subtree: true }).some(a => a.id === 'pete-logo')) stopLogo();
  showInitials(!letters.classList.contains('initials'));
};
$('#play-logo').onclick = () => {
  if (letters.classList.contains('initials')) {
    showInitials(false);
    stopLogo();
  }
  browlineMotion.playLogo(letters);
};
const primary = token('pittawat-blue');
$('#pete-blue').onclick = () => copy(format(primary), 'Copied ' + format(primary));
function updateLogoHint() {
  const reduced = browlineMotion.reducedMotion.matches;
  $('#play-logo').disabled = reduced;
  $('#logo-info').textContent = reduced
    ? 'Select Show initials to see the two Ps in PetePittawat.'
    : logoHint;
}
browlineMotion.reducedMotion.addEventListener('change', updateLogoHint);
updateLogoHint();

let exportName = '';
function render() {
  const current = state.version === 'current',
    mobile = state.size === 'mobile',
    thai = state.lang === 'th';
  const width = mobile ? 390 : 1200;
  const design = current ? 'Current' : 'Redesign';
  const label =
    design +
    ' · ' +
    (dark || current ? 'Dark' : 'Light') +
    ' · ' +
    width +
    'px · ' +
    (thai ? 'Thai' : 'English');
  root.classList.toggle('dark', dark);
  root.classList.toggle('phone', mobile);
  const siteStyles = getComputedStyle(references[state.size].contentDocument.documentElement);
  const siteToken = key => siteStyles.getPropertyValue('--' + key).trim() || token(key);
  function px(key) {
    probe.style.fontSize = current ? siteToken(key) : token(key);
    return Math.round(parseFloat(getComputedStyle(probe).fontSize) * 100) / 100;
  }
  const size = (key, desktop, phone) => (current ? px(key) : mobile ? phone : desktop);
  const colors = palette(current);
  $('#pete-blue code').textContent = format(primary);
  $('#pete-blue').setAttribute('aria-label', 'Copy Pittawat Blue ' + format(primary));
  showColors(colors, current);
  const vars = {
    ...colors,
    logo: primary,
    'font-heading': token('font-heading'),
    'font-body': token('font-body'),
    'font-editorial': token('font-editorial'),
  };
  const fontLabels = {
    heading: 'Anuphan',
    body: 'Krub',
    editorial: thai ? 'Noto Serif Thai' : 'Noto Serif',
  };
  const type = [
    [
      'page-title',
      'Page title',
      'Research',
      'งานวิจัย',
      size('type-page-title', 60, 40),
      current ? Number(siteToken('leading-title')) : 1.14,
    ],
    [
      'section-title',
      'Section',
      'Latest writing',
      'บทความล่าสุด',
      size('type-section-title', 32, 24),
      current ? Number(siteToken('leading-title')) : 1.14,
    ],
    [
      'card-title',
      'Card title',
      'Reasoning models',
      'โมเดลที่ใช้เหตุผล',
      size('type-card-title', 22, 18),
      current ? Number(siteToken('leading-title')) : 1.14,
    ],
    [
      'lead',
      'Lead',
      'How do models learn?',
      'โมเดลเรียนรู้ได้อย่างไร',
      size('type-home-lead', 28, 21),
      current ? Number(siteToken('leading-lead')) : 1.43,
    ],
    [
      'prose',
      'Article',
      'The common language of knowledge',
      'เมื่อ AI กลายเป็นภาษากลางของความรู้',
      size('type-prose', 20, 18),
      current ? Number(siteToken('leading-prose')) : mobile ? 1.68 : 1.8,
    ],
    [
      'body',
      'Body',
      'I study how language models acquire and express behavior.',
      'ผมศึกษาว่าโมเดลภาษาเรียนรู้และแสดงพฤติกรรมอย่างไร',
      size('type-body', 18, 16),
      current ? Number(siteToken('leading-body')) : 1.55,
    ],
    [
      'meta',
      'Metadata',
      '6 min read · English',
      'อ่าน 6 นาที · ภาษาไทย',
      size('type-meta', 16, 14),
      current ? Number(siteToken('leading-body')) : 1.55,
    ],
  ];
  for (const id of ['type', 'spacing', 'layout']) $('#' + id + '-milestone').hidden = current;
  $('#type-info').textContent = width + 'px frame · Font size / line height';
  $('#type').replaceChildren(
    ...type.map(([key, title, en, th, sz, lh]) => {
      const heading = key.endsWith('-title');
      const role = heading ? 'heading' : key === 'lead' ? 'editorial' : 'body';
      const row = document.createElement('div');
      row.innerHTML =
        '<div><b>' +
        title +
        '</b><small>' +
        fontLabels[role] +
        '</small></div><span class="specimen" lang="' +
        state.lang +
        '">' +
        (thai ? th : en) +
        '</span><code>' +
        sz +
        'px / ' +
        lh +
        '</code>';
      Object.assign(row.querySelector('.specimen').style, {
        fontFamily: vars['font-' + role],
        fontSize: sz + 'px',
        fontWeight: heading ? 700 : 400,
        lineHeight: lh,
        letterSpacing: heading && !thai ? '-.035em' : 'normal',
      });
      vars['type-' + key] = sz + 'px';
      vars['leading-' + key] = lh;
      return row;
    })
  );
  $('#reading-link').dataset.screen = thai ? 'thai' : 'article';
  const unit = px('space-1');
  $('#box-spacing').hidden = current;
  if (!current) {
    $('#box-spacing tbody').innerHTML = token('spacing-steps')
      .split(/\s+/)
      .map(step => {
        const value = px('ds-space-' + step) + 'px';
        vars['space-' + step] = value;
        vars['margin-' + step] = value;
        vars['padding-' + step] = value;
        return `<tr>
        <th scope="row">${step}</th>
        <td><span class="space-sample"><i style="margin-inline-start:var(--ds-margin-${step})"></i></span></td>
        <td><span class="space-sample"><i style="padding-inline-start:var(--ds-padding-${step})"></i></span></td>
        <td><code>${value}</code></td>
      </tr>`;
      })
      .join('');
  }
  const spaces = current
    ? [...token('spacing-steps').split(/\s+/), 'section'].map(n => [
        n === 'section' ? 'Section gap' : 'Space ' + n,
        px('space-' + n),
        'space-' + n,
      ])
    : [
        ['Icon gap', 'gap-icon'],
        ['Action gap', 'gap-actions'],
        ['Card inset', 'inset-card'],
        ['Row inset', 'inset-row'],
        ['Section gap', 'gap-section'],
      ].map(([name, key]) => [name, px('preview-' + key), key]);
  $('#space-info').textContent = current
    ? 'The site uses a ' + unit + 'px base unit and a responsive section gap.'
    : 'Gaps and insets use ' + unit + 'px steps. Insets and section gaps grow on desktop.';
  $('#spaces').innerHTML = spaces
    .map(([name, n, key]) => {
      vars[key] = n + 'px';
      return (
        '<div class="space-row"><b>' +
        name +
        '</b><i style="--space-size:' +
        n +
        'px"></i><code>' +
        n +
        'px</code></div>'
      );
    })
    .join('');
  const column = current
    ? Math.min(px('content-width'), width - 2 * px('page-gutter'))
    : width - 2 * px('preview-page-gutter');
  const nav = px(current ? 'nav-height' : 'preview-nav-height');
  const gutter = (width - column) / 2;
  Object.assign(vars, {
    'content-width': column + 'px',
    'page-gutter': gutter + 'px',
    'nav-height': nav + 'px',
  });
  $('.frame').style.setProperty('--column', (100 * column) / width + '%');
  $('#measure').textContent = column + 'px';
  $('#dimensions').innerHTML = [
    ['Frame', width + 'px'],
    ['Page and article', column + 'px'],
    ['Side gutters', gutter + 'px'],
    ['Navigation', nav + 'px'],
  ]
    .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
    .join('');
  for (const part of ['control', 'card', 'dialog']) {
    const radius = px((current ? '' : 'preview-') + 'radius-' + part) + 'px';
    vars['radius-' + part] = radius;
    $('#' + part + '-radius').textContent = radius;
  }
  for (const name of ['corner-shape', 'panel', 'panel-gradient', 'panel-filter'])
    vars[name] = current ? siteToken(name) : token('preview-' + name);
  vars['shadow-overlay'] = token(current ? 'shadow-overlay' : 'overlay-shadow');
  vars['nav-background'] = token(current ? 'nav-bg' : 'brand-nav-background');
  for (const name of ['nav-gradient', 'nav-filter', 'page-glow', 'orbit-glow', 'orbit-blur'])
    vars[name] = token('brand-' + name);
  for (const name of ['press', 'fast', 'normal', 'slow', 'emphasized'])
    vars['duration-' + name] = token('motion-time-' + name);
  for (const name of ['settle', 'default', 'accent'])
    vars['spring-' + name] = token('motion-spring-' + name);
  vars['ease-standard'] = 'var(--ds-spring-default)';
  vars['stagger-xs'] = token('motion-time-stagger');
  // Drop redesign-only roles when switching to the current site.
  for (const key of Array.from(root.style)) {
    if (key.startsWith('--ds-') && !Object.hasOwn(vars, key.slice(5)))
      root.style.removeProperty(key);
  }
  for (const [k, v] of Object.entries(vars)) root.style.setProperty('--ds-' + k, v);

  for (const a of all('[data-screen], [data-item]')) {
    a.target = '_top';
    a.href =
      (a.dataset.screen ? '/screens/' + a.dataset.screen : '/components/' + a.dataset.item) +
      '/?mode=' +
      state.version +
      '&device=' +
      state.size;
  }
  exportName =
    'petepittawat-' +
    (current ? 'current' : 'redesign') +
    '-' +
    (dark || current ? 'dark' : 'light') +
    '-' +
    width +
    '-' +
    state.lang +
    '.css';
  $('#export-info').textContent = label + ' · Resolved values for this frame.';
  $('#code').textContent =
    '/* ' +
    label +
    ' */\n:root {\n' +
    Object.entries(vars)
      .map(([k, v]) => {
        const name = pittawatColors[k];
        return '  --ds-' + k + ': ' + v + ';' + (name ? ' /* ' + name + ' */' : '');
      })
      .join('\n') +
    `
}

@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  :root {
    --ds-panel: var(--ds-surface);
    --ds-panel-gradient: none;
    --ds-panel-filter: none;
    --ds-nav-background: var(--ds-surface);
    --ds-nav-gradient: none;
    --ds-nav-filter: none;
    --ds-page-glow: none;
    --ds-orbit-glow: none;
    --ds-orbit-blur: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --ds-duration-press: 1ms;
    --ds-duration-fast: 1ms;
    --ds-duration-normal: 1ms;
    --ds-duration-slow: 1ms;
    --ds-duration-emphasized: 1ms;
    --ds-stagger-xs: 0ms;
  }
}
`;
}
function refresh() {
  render();
}
matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)').addEventListener(
  'change',
  refresh
);
$('#tokens').onclick = () => {
  window.frameElement?.scrollIntoView({ block: 'center' });
  dialog.showModal();
};
$('#copy').onclick = () => copy($('#code').textContent, 'CSS copied');
$('#download').onclick = () => {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([$('#code').textContent], { type: 'text/css' }));
  link.download = exportName;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};
for (const b of all('#filters button:enabled')) {
  b.onclick = () => {
    for (const other of all('#filters button:enabled'))
      other.setAttribute('aria-pressed', String(other === b));
    const type = b.textContent.trim();
    for (const a of all('[data-kind]')) a.hidden = type !== 'All' && type !== a.dataset.kind;
  };
}
render();
