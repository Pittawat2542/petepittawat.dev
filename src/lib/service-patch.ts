import { months, type ServiceEntry } from './academic-service.ts';
import { escapeXml } from './article-diagram.ts';
const cream = '#fff1cf';
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('');
const art: Record<string, [thread: string, horizon: string, scene: string]> = {
  'ACL ARR': [
    '#7cd6fa',
    '#2578c2',
    `<g transform="rotate(-12 80 80)">
  <path d="M61 53H89L101 65V106H61Z" fill="${cream}"/>
  <path d="M88 53V67H101" fill="var(--low)"/>
  <path stroke="#183451" stroke-width="4" d="M68 69H83M68 78H93M68 87H87"/>
  <path d="M73 95l6 6 13-12" fill="none" stroke="var(--low)" stroke-width="4"/></g>
  <g transform="rotate(-24 80 80)"><path d="M114 69C146 78 106 93 72 93S16 78 57 69" stroke="currentColor" stroke-width="4" fill="none"/><path d="M47 66L62 68L53 80Z"/></g>
  ${repeat(3, i => `<path transform="translate(${68 + i * 12} ${i === 1 ? 39 : 42})" d="M0-5L1.6-1.5L5 0L1.6 1.5L0 5L-1.6 1.5L-5 0L-1.6-1.5Z"/>`)}`,
  ],
  LASS: [
    '#ffa584',
    '#bc4650',
    `<path d="M47 64L67 48L87 61L106 49L116 68L87 61L67 48L64 63" stroke="currentColor" stroke-width="2" fill="none"/>
  ${[
    [47, 64],
    [67, 48],
    [87, 61],
    [106, 49],
    [116, 68],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${cream}"/>`)
    .join('')}
  <path d="M38 105V79Q54 65 78 66V75L94 80Q108 80 122 86V105Q81 119 38 105" fill="${cream}"/>
  <path d="M38 91Q71 76 122 92V105Q80 119 38 105" fill="currentColor"/>
  ${repeat(9, i => `<path transform="translate(${40 + i * 9.3} ${94 + 4 * Math.sin(i * 0.4)})" d="M0 10V3a3 3 0 0 1 6 0V10Z" fill="#562c33"/>`)}
  ${repeat(4, i => `<path transform="translate(${41 + i * 9} ${80 - 2.7 * i})" d="M0 8V3a3 3 0 0 1 6 0V8Z" fill="var(--low)"/>`)}`,
  ],
  ICCE: [
    '#7ee6cd',
    '#189688',
    `<g transform="rotate(-24 80 80)">
  <path d="M35 71H62V94H35ZM98 71H125V94H98Z" stroke="currentColor" stroke-width="2" fill="var(--low)"/>
  <path stroke="#12314c" stroke-width="2" d="M44 71V94M53 71V94M107 71V94M116 71V94M35 82H125"/>
  ${repeat(4, i => `<path transform="rotate(${90 * i} 80 82)" stroke="${cream}" stroke-width="3" d="M70 61V68M77 61V68M84 61V68M91 61V68"/>`)}
  <rect x="64" y="66" width="32" height="32" rx="4" fill="#16334b" stroke="currentColor" stroke-width="4"/>
  <path d="M80 70L70 84H79L76 94L91 79H82Z" fill="${cream}"/>
  <path d="M61 49Q80 31 99 49M68 56Q80 44 92 56" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
  ],
  ToG: [
    '#c6afff',
    '#735ac7',
    `<circle cx="80" cy="80" r="34" fill="var(--low)"/>
  <ellipse cx="80" cy="80" rx="49" ry="12" transform="rotate(-24 80 80)" stroke="currentColor" stroke-width="4" fill="none"/>
  <g transform="rotate(-10 80 80)"><path fill="${cream}" stroke="#201f40" stroke-width="2.5" d="M68 62Q54 60 50 78Q41 115 65 94L71 88H89L95 94Q119 115 110 78Q106 60 92 62Z"/>
  <path stroke="#272442" stroke-width="5" d="M59 76H75M67 68V84"/>
  <circle cx="91" cy="79" r="4" fill="var(--low)"/><circle cx="100" cy="72" r="4" fill="#272442"/></g>`,
  ],
  SRW: [
    '#ffe289',
    '#cb852d',
    `<g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="70" cy="76" r="30"/>
  ${repeat(10, i => `<g transform="rotate(${36 * i} 70 76)"><path d="M70 76V46"/><rect x="66" y="43" width="8" height="6" fill="var(--low)"/></g>`)}
  <path d="M58 113L70 76L82 113" stroke-width="4"/></g>
  <path d="M47 80L117 54L98 104L79 93L69 103L66 89Z" stroke="#15243c" stroke-width="3" fill="${cream}"/>
  <path d="M66 87L114 56L77 91L69 101Z" fill="var(--low)"/>`,
  ],
  WiNLP: [
    '#ffcd79',
    '#de7547',
    `<g fill="url(#STEEL)"><circle cx="80" cy="80" r="39" stroke="url(#STEEL)" stroke-width="2" fill="none"/>
  ${repeat(6, i => `<path transform="rotate(${i * 60} 80 80)" d="M70 55Q70 45 80 45Q92 45 91 56Q91 65 81 65L73 70L74 63Q70 61 70 55" stroke="#283440" stroke-width="1.4"/>`)}
  <path fill="#ffffff" d="M80 64L84 76L96 80L84 84L80 96L76 84L64 80L76 76Z"/></g>`,
  ],
  FDG: [
    '#94cbff',
    '#4573df',
    `<ellipse cx="80" cy="81" rx="47" ry="32" transform="rotate(-26 80 81)" fill="none" stroke="currentColor" stroke-width="2.5"/>
  ${repeat(2, i => `<path transform="translate(${i ? 98 : 62} ${i ? 72 : 85}) rotate(${i ? 12 : -12})" d="M-7-8C-18-31 18-31 7-8L21-1Q24 6 11 7L17 22H5L0 12L-5 22H-17L-11 7Q-24 6-21-1Z" fill="${i ? cream : 'currentColor'}" stroke="#142341" stroke-width="2"/>`)}`,
  ],
  CoG: [
    '#ffaccf',
    '#c45584',
    `<path d="M40 102V78L46 63L51 78L56 72L61 54L66 76L78 66L92 76L98 54L103 72L108 78L114 63L120 78V103Z" fill="var(--low)"/>
  <path d="M81 89L74 61" stroke="#101e36" stroke-width="14"/><path d="M81 89L74 61" stroke="${cream}" stroke-width="7"/>
  <circle cx="73" cy="59" r="15" stroke="#101e36" stroke-width="3"/><circle cx="69" cy="54" r="4" fill="${cream}"/>
  <path d="M46 110V98L59 86H102L114 98V110Z" fill="#182843" stroke="currentColor" stroke-width="3"/><path d="M47 98H114M91 92H102" stroke="${cream}" stroke-width="4"/>`,
  ],
  ICIDS: [
    '#a6e4ec',
    '#499cae',
    `<path d="M43 80Q63 78 80 90Q97 78 117 80V106Q97 103 80 114Q63 103 43 106Z" fill="currentColor"/>
  <path d="M48 73Q66 73 80 87Q94 73 112 73V99Q94 99 80 109Q66 99 48 99Z" fill="${cream}" stroke="#152943" stroke-width="3"/>
  <path d="M80 90V109" stroke="#152943" stroke-width="3"/>
  <path stroke="currentColor" stroke-width="3.5" fill="none" d="M80 82V47M80 76L60 59M80 76L100 59"/>
  ${[
    [60, 58],
    [80, 45],
    [100, 58],
  ]
    .map(
      ([x, y]) =>
        `<path transform="translate(${x} ${y})" fill="${cream}" d="M0-9L3-3L9 0L3 3L0 9L-3 3L-9 0L-3-3Z"/>`
    )
    .join('')}`,
  ],
};
function weaveShadow(id: string, outline: string) {
  return `<defs>
        <clipPath id="${id}cloth"><path d="${outline}"/></clipPath>
        <linearGradient id="${id}shade">
        <stop stop-color="#040d20" stop-opacity="0"/>
        <stop offset=".28" stop-color="#040d20" stop-opacity=".12"/>
        <stop offset=".52" stop-color="#040d20" stop-opacity=".32"/>
        <stop offset=".78" stop-color="#040d20" stop-opacity=".09"/>
        <stop offset="1" stop-color="#040d20" stop-opacity="0"/>
        </linearGradient></defs>
        <g clip-path="url(#${id}cloth)"><g class="shade">
        <rect x="17" y="-50" width="126" height="260" transform="rotate(26 80 80)" fill="url(#${id}shade)"/>
        </g></g>`;
}
// SVG markup is generated at build time. Only fixed artwork and validated labels enter the template.
export function servicePatch(
  entry: ServiceEntry,
  year: number,
  index: number,
  cycleIndex: number,
  referenceYear = new Date().getUTCFullYear()
) {
  const { journal, roles, badge } = entry;
  const id = 'service-' + index + '-' + cycleIndex + '-';
  const label = escapeXml(badge || 'Service');
  const [thread, horizon, scene] = (Object.hasOwn(art, badge) ? art[badge] : undefined) ?? [
    '#94cbff',
    '#4573df',
    '<path d="M80 42L90 71L116 80L90 89L80 118L70 89L44 80L70 71Z"/>',
  ];
  const month = months.find(m => m === entry.cycles[cycleIndex]);
  const foil = roles.includes('Area chair');
  const title = foil
    ? 'AREA CHAIR'
    : roles.length === 1 && roles[0] === 'Reviewer'
      ? 'REVIEWER'
      : 'SERVICE';
  const outline = journal
    ? 'M35 6H125L154 35V125L125 154H35L6 125V35Z'
    : 'M80 3a77 77 0 1 1 0 154a77 77 0 1 1 0 -154Z';
  const hue = (referenceYear - year) * 21 + (month ? (months.indexOf(month) - 6) * 7 : 0);
  const date = month ? month.slice(0, 3).toUpperCase() + ' · ' + year : year;
  const depth = foil ? 3 : 1.5;
  const uid = id + 'back';
  const center = (entry.cycles.length - 1) / 2;
  const shift = entry.cycles.length ? cycleIndex - center : 0;
  const spread = shift / Math.max(1, center);
  return `<span data-date="${date}" class="patch ${foil ? 'foil' : ''}" aria-hidden="true" style="--shift:${shift};--spread:${spread};--depth:${depth}px;color:oklch(from ${foil ? '#d5dce4' : thread} l c calc(h + ${hue}));--low:oklch(from ${foil ? '#65707e' : horizon} l c calc(h + ${hue}))"><span class="dial">
${repeat(
  depth * 2 + 1,
  i =>
    `<span class="edge ${journal ? 'oct' : ''}" style="transform:translateZ(${(i - depth) * 0.93}px)"></span>`
)}
          <span class="edge spine"></span><svg class="back" viewBox="0 0 160 160" fill="currentColor">
 <defs><pattern id="${uid}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="4" height="4" fill="#152236"/><path d="M0 1H4" stroke="currentColor" stroke-opacity=".15"/></pattern>
 <linearGradient id="${uid}s" x2="1" y2=".55"><stop stop-color="#586471"/><stop offset=".45" stop-color="#f7fafc"/><stop offset=".7" stop-color="#9baab7"/><stop offset="1" stop-color="#dae2eb"/></linearGradient></defs>
 <path d="${outline}" fill="url(#${uid}${foil ? 's' : ''})" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
 <path d="${outline}" transform="translate(8 8) scale(.9)" fill="none" stroke="${foil ? '#5c6675' : 'currentColor'}" stroke-width="2" stroke-dasharray="${foil ? 'none' : '4 3'}"/>
 <g fill="${foil ? '#1b2634' : 'currentColor'}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700">
 <path d="M80 21L83 30L92 33L83 36L80 45L77 36L68 33L77 30Z"/>
 <text x="80" y="66" font-size="18">${label}</text>
 <rect x="22" y="74" width="116" height="24" rx="3"/>
 <text x="80" y="90" font-size="12" letter-spacing="1.4" fill="${foil ? '#e1e7ee' : '#152236'}">${title}</text>
 <text x="80" y="120" font-size="15">${date}</text></g>${foil ? '' : weaveShadow(uid, outline)}</svg>
<svg class="front" viewBox="0 0 160 160" fill="currentColor">
 <defs><linearGradient id="${id}thread"><stop stop-color="currentColor"/></linearGradient><clipPath id="${id}"><circle cx="80" cy="80" r="49"/></clipPath>
 <path id="${id}a" d="M27 80a53 53 0 0 1 106 0"/><path id="${id}b" d="M16 80a64 64 0 0 0 128 0"/></defs>
     <path d="${outline}" fill="#101e36" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
 <path d="${outline}" transform="translate(4 4) scale(.95)" stroke="currentColor" fill="none" stroke-width="2" stroke-dasharray="1 3"/>
<g text-anchor="middle" fill="${foil ? '#f7faff' : '#fff6dc'}"  font-family="Arial,sans-serif" font-weight="bold" letter-spacing="1.6">
${
  journal
    ? `<text x="80" y="28" font-size="15">${label}</text><text x="80" y="143" font-size="15">${date}</text>`
    : `<text font-size="15"><textPath href="#${id}a" startOffset="50%">${label}</textPath></text>
<text font-size="${month ? 13 : 15}"><textPath href="#${id}b" startOffset="50%">${date}</textPath></text>`
}</g>
 <path d="M23 73l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z M137 73l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
 <g transform="translate(7.2 7.2) scale(.91)"><circle cx="80" cy="80" r="50" fill="#0b1932" stroke="currentColor" stroke-width="2"/>
 <g clip-path="url(#${id})">
 <circle cx="80" cy="164" r="71" fill="var(--low)" stroke="currentColor" stroke-width="3"/>
 <circle cx="66" cy="181" r="74" fill="#152446"/>
 ${[
   [42, 70],
   [50, 55],
   [66, 39],
   [94, 39],
   [110, 55],
   [119, 71],
   [59, 115],
   [100, 115],
 ]
   .map(
     ([x, y]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${foil ? '#ffffff' : '#fff7de'}" />`
   )
   .join('')}
 ${scene.replaceAll('STEEL', foil ? id + 'steel' : id + 'thread')}</g></g>
${foil ? metalFinish(id, outline) : clothFinish(id, outline)}</svg></span></span>`;
}

function clothFinish(id: string, outline: string) {
  return `<defs>
<pattern id="${id}fabric" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(26)">
<path d="M0 1H5M0 3.5H5" stroke="#010818" stroke-opacity=".24" stroke-width="1"/>
<path d="M0 2H2.5M2.5 4.5H5" stroke="#fff5dd" stroke-opacity=".21" stroke-width="1"/>
<path d="M1 0V2.5M3.5 2.5V5" stroke="#101623" stroke-opacity=".22" stroke-width="1.2"/>
</pattern>
<filter id="${id}grain" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<clipPath id="${id}mask"><path d="${outline}"/></clipPath>
</defs>
<g clip-path="url(#${id}mask)">
<path d="${outline}" fill="url(#${id}fabric)"/>
<rect width="160" height="160" filter="url(#${id}grain)" opacity=".16"/>
<circle cx="80" cy="80" r="45.5" stroke="#071325" stroke-opacity=".7" stroke-width="2.6" stroke-dasharray="1 2" fill="none"/>
</g>
<g fill="none" transform="translate(1.6 1.6) scale(.98)" stroke-linejoin="round">
<path d="${outline}" stroke="currentColor" stroke-width="6.6"/>
<path d="${outline}" stroke="#061227" stroke-width="7" stroke-opacity=".68" stroke-dasharray="1.1 1.7"/>
<path d="${outline}" stroke="#fff4dd" stroke-width="4.2" stroke-opacity=".48" stroke-dasharray=".8 2" stroke-dashoffset="-1.3"/>
</g>
<path d="${outline}" transform="translate(7.2 7.2) scale(.91)" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3.5 2.5" opacity=".83" fill="none"/>${weaveShadow(id, outline)}`;
}
function metalFinish(id: string, outline: string) {
  return `<defs>
<clipPath id="${id}rim"><path d="${outline}"/></clipPath>
<linearGradient id="${id}steel" x2="1" y2="1">
${['#eef2f6', '#75818f', '#ffffff', '#c5cdd6', '#637080', '#d6dee6', '#fff'].map((color, k) => `<stop offset="${k / 6}" stop-color="${color}"/>`).join('')}
</linearGradient>
<linearGradient id="${id}light"><stop stop-color="white" stop-opacity="0"/><stop offset=".52" stop-color="#ffffff" stop-opacity=".44"/><stop offset=".55" stop-color="white" stop-opacity=".14"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
</defs>
<path d="${outline}" fill="none" stroke="url(#${id}steel)" stroke-width="6"/>
<path d="${outline}" fill="url(#${id}steel)" opacity=".14"/>
<circle cx="80" cy="80" r="45.5" fill="none" stroke="url(#${id}steel)" stroke-width="4"/>
<g clip-path="url(#${id}rim)">
${Array.from({ length: 108 }, (_, k) => {
  const t = k * 2.4,
    r = 50 + ((k * 13) % 21);
  if (Math.abs(Math.cos(t)) < 0.6 || Math.abs(Math.sin(t)) < 0.18) return '';
  return `<circle cx="${80 + r * Math.cos(t)}" cy="${80 + r * Math.sin(t)}" r="${0.35 + (k % 4) * 0.19}" fill="#eaf3fc" opacity=".78"/>`;
}).join('')}
<g class="shine"><g transform="skewX(-28)"><rect x="33" width="60" height="160" fill="url(#${id}light)"/><rect x="72" width="5" height="160" fill="#ffffff" opacity=".25"/></g></g>
</g>
<g class="glint" fill="#ffffff" stroke="#b2c1d1" stroke-width=".8">
${[
  [30, 43, 0.68],
  [124, 39, 0.45],
  [128, 116, 0.8],
  [117, 126, 0.36],
  [23, 102, 0.48],
]
  .map(
    ([x, y, r]) =>
      `<path transform="translate(${x} ${y}) scale(${r})" d="M0 -15Q1 -1 12 0Q1 1 0 15Q-1 1 -12 0Q-1 -1 0 -15Z"/>`
  )
  .join('')}</g>`;
}
