import { dedupeTags, hashToUint32 } from '../src/lib/artwork.ts';
import { tagHues, topicHue } from '../src/lib/tag-hues.ts';

// Each motif is centered on the origin, with a roughly 100-unit footprint.
const motifs = {
  flask:
    '<path d="M-19-45H19M-12-45V-8L-42 32Q-48 43-34 43H34Q48 43 42 32L12-8V-45M-28 14Q-16 5 0 14T28 14"/><circle cx="-8" cy="27" r="3"/>',
  rocket:
    '<path d="M-25 7Q-5-42 45-45Q42 5-7 25ZM-19-5L-41 0L-49 19L-21 12M5 19L0 41L-19 49L-12 21M-23 24L-40 41"/><circle cx="17" cy="-17" r="10"/>',
  people:
    '<circle cy="-19" r="16"/><path d="M-26 36Q-26 6 0 6T26 36ZM-33-27A12 12 0 0 0-33-3M33-27A12 12 0 0 1 33-3M-32 9Q-52 9-52 31H-40M32 9Q52 9 52 31H40"/>',
  flag: '<path d="M-29 44V-39Q-10-51 8-40T44-40V6Q26 18 8 6T-29 6M-45 44H-13"/>',
  film: '<rect x="-48" y="-32" width="96" height="64" rx="6"/><path d="M-30-32V32M30-32V32M-48-11H-30M-48 11H-30M30-11H48M30 11H48M-8-13L14 0-8 13Z"/>',
  quill: '<path d="M-43 43L23-23M-28 28Q-43-42 44-44Q46-13 30 4L8 7 16 16Q-1 31-28 28Z"/>',
  gem: '<path d="M-50-14L-25-38H25L50-14 0 43ZM-50-14H50M-25-38L-15-14 0 43 15-14 25-38M-15-14L0-38 15-14"/>',
  braces:
    '<path d="M-20-40Q-36-40-36-26V-13Q-36 0-50 0Q-36 0-36 13V26Q-36 40-20 40M20-40Q36-40 36-26V-13Q36 0 50 0Q36 0 36 13V26Q36 40 20 40"/>',
  table:
    '<rect x="-45" y="-35" width="90" height="70" rx="7"/><path d="M-45-14H45M-45 10H45M-14-14V35M14-14V35"/>',
  widget:
    '<rect x="-45" y="-39" width="90" height="78" rx="12"/><path d="M-45-13H45M-11-13V39"/><circle cx="-30" cy="-26" r="3" fill="currentColor"/>',
  focus: '<path d="M-40-18V-40H-18M18-40H40V-18M40 18V40H18M-18 40H-40V18"/><circle r="15"/>',
  pulse: '<path d="M-54 0H-28L-13-34 8 38 23 0H54"/>',
  constellation:
    '<path d="M-54 19L-19-15 13 9 54-24M-19-15L-6-46"/><g fill="currentColor"><circle cx="-54" cy="19" r="6"/><circle cx="-19" cy="-15" r="8"/><circle cx="13" cy="9" r="5"/><circle cx="54" cy="-24" r="6"/><circle cx="-6" cy="-46" r="4"/></g>',
  orbit:
    '<ellipse rx="56" ry="17" transform="rotate(-28)"/><circle r="30"/><circle cx="42" cy="-31" r="6" fill="currentColor"/>',
  compass:
    '<circle r="41" stroke-dasharray="3 10"/><path d="M0-53Q4-5 39 0Q4 5 0 53Q-4 5-39 0Q-4-5 0-53Z"/>',
  circuit:
    '<path d="M-55 17H-25L7-15H44M-54 34H-17L8 9H26"/><circle cx="50" cy="-15" r="6"/><circle cx="32" cy="9" r="6"/>',
  branch:
    '<path d="M-38 0H-7V-29H30M-7 0V29H30"/><circle cx="-46" r="8"/><rect x="30" y="-39" width="20" height="20" rx="5"/><rect x="30" y="19" width="20" height="20" rx="5"/>',
  cube: '<path d="M0-47L42-24V24L0 47-42 24V-24ZM-42-24L0 0 42-24M0 0V47M-21-35L21-12V6"/>',
  layers: '<path d="M0-44L52-17 0 10-52-17ZM-52 1L0 28 52 1M-52 19L0 46 52 19"/>',
  cursor: '<path d="M-20-22L38 1 13 10 4 35ZM-38-39L-48-49M-14-41V-54M-39-16H-53"/>',
  code: '<path d="M-25-21L-48 0-25 21M25-21L48 0 25 21M10-34L-10 34"/>',
  pages: '<path d="M0-16Q-21-34-48-29V25Q-21 20 0 37Q21 20 48 25V-29Q21-34 0-16V37"/>',
  spark:
    '<path fill="currentColor" stroke="none" d="M0-34Q3-3 31 0Q3 3 0 34Q-3 3-31 0Q-3-3 0-34"/>',
};
type Motif = keyof typeof motifs;

const families: Record<string, Motif[]> = {
  ai: ['constellation', 'orbit'],
  'data science': ['branch', 'constellation'],
  medical: ['pulse', 'layers'],
  reasoning: ['branch', 'compass'],
  typhoon: ['orbit', 'circuit'],
  mcp: ['branch', 'code'],
  philosophy: ['compass', 'orbit'],
  agents: ['branch', 'circuit'],
  workflow: ['circuit', 'branch'],
  product: ['cube', 'layers', 'cursor'],
  review: ['compass', 'quill'],
  movie: ['film', 'spark'],
  books: ['pages', 'spark', 'layers'],
  'operating systems': ['circuit', 'layers'],
  'computer science': ['branch', 'code'],
  flutter: ['layers', 'code', 'cursor', 'focus', 'widget', 'branch'],
  dart: ['code', 'circuit', 'gem', 'braces'],
  web: ['cursor', 'code', 'layers'],
  python: ['code', 'branch', 'table', 'braces'],
  javascript: ['code', 'cursor', 'branch'],
};

const topicNames = new Map(Object.keys(tagHues).map(name => [name.toLowerCase(), name]));

// Sharp's SVG renderer needs sRGB. Convert the badge's OKLCH hue at a
// consistent lightness and chroma so yellow and blue marks have similar weight.
function motifColor(topic: string, L: number) {
  const angle = (topicHue(topicNames.get(topic) ?? topic) * Math.PI) / 180;
  const a = 0.14 * Math.cos(angle);
  const b = 0.14 * Math.sin(angle);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return (
    '#' +
    channels
      .map(value => {
        const c = Math.max(0, Math.min(1, value));
        const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
        return Math.round(255 * srgb)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
}

const projectMotifs: Record<string, Motif[]> = {
  research: ['flask', 'constellation', 'orbit', 'focus'],
  'side project': ['circuit', 'cube', 'pulse', 'cursor'],
  initiative: ['rocket', 'widget', 'cube', 'layers'],
  'open source': ['branch', 'code', 'braces', 'circuit'],
  tutorial: ['pages', 'cursor', 'code', 'quill'],
  extracurricular: ['flag', 'widget', 'people', 'cursor'],
  'senior project': ['branch', 'pages', 'layers', 'focus'],
  'group project': ['people', 'cube', 'branch', 'focus'],
  leadership: ['compass', 'flag', 'people', 'constellation'],
  'class project': ['pages', 'braces', 'widget', 'layers'],
  freelance: ['gem', 'cursor', 'widget', 'pulse'],
};

export function projectDecoration(
  key: string,
  type: string | undefined,
  tags: readonly string[],
  light: boolean
) {
  const normalizedType = type?.trim().toLowerCase();
  const category = normalizedType && normalizedType.length > 0 ? normalizedType : 'project';
  const shapes =
    (Object.hasOwn(projectMotifs, category) ? projectMotifs[category] : undefined) ??
    (['cube', 'layers', 'code', 'circuit'] as const);
  const grid = `<pattern id="project-grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M40 0H0V40" fill="none" stroke="${light ? '#637ce3' : '#aacaff'}" stroke-width="2"/>
  </pattern>
  <rect width="1200" height="630" fill="url(#project-grid)" opacity=".09"/>`;
  return grid + decoration(key, [...tags, category], light, shapes);
}

export function blogDecoration(key: string, tags: readonly string[], light: boolean) {
  return decoration(key, tags, light);
}

function tagBackground(key: string, tags: readonly string[], light: boolean) {
  const topics = dedupeTags(tags)
    .map(tag => tag.toLowerCase())
    .sort();
  const seed = JSON.stringify([key, topics]);
  const random = (slot: string) => hashToUint32(slot + seed) / 2 ** 32;
  const colors = topics.map(topic => motifColor(topic, light ? 0.49 : 0.8));
  // Give each tag its own patch of sky instead of averaging complementary hues.
  const rotation = (random('glow') - 0.5) * 0.85;
  const glows = topics.map((topic, i) => {
    const color = motifColor(topic, light ? 0.82 : 0.65);
    const angle = rotation + (i * Math.PI * 2) / colors.length;
    const cx = colors.length === 1 ? 50 : 50 + 31 * Math.cos(angle);
    const cy = colors.length === 1 ? 50 : 50 + 30 * Math.sin(angle);
    const opacity =
      colors.length === 1 ? 0.23 : (light ? 0.35 : 0.32) * Math.min(1, 3 / colors.length);
    return `<radialGradient id="tag-glow-${i}" cx="${cx.toFixed(1)}%" cy="${cy.toFixed(1)}%" r="${colors.length === 1 ? 73 : 56}%">
      ${colors.length === 1 ? `<stop stop-color="${color}" stop-opacity="0.05"/>` : ''}
      <stop offset="${colors.length === 1 ? 0.46 : 0}" stop-color="${color}" stop-opacity="${opacity}"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </radialGradient><rect width="1200" height="630" fill="url(#tag-glow-${i})"/>`;
  });
  // Contained covers can leave space on either side. Meet the card sky at
  // every image edge without fading the motifs or the illustration.
  const edge = `<radialGradient id="tag-edge">
    <stop offset="0.64" stop-color="white"/>
    <stop offset="1" stop-color="white" stop-opacity="0"/>
  </radialGradient><mask id="tag-mask"><rect width="1200" height="630" fill="url(#tag-edge)"/></mask>`;
  const sky = `${edge}<g mask="url(#tag-mask)">${glows.join('')}</g>`;
  if (!colors.length) colors.push(light ? '#2857ad' : '#88bbff');
  return { sky, colors, topics, random };
}

export function publicationDecoration(key: string, tags: readonly string[], light: boolean) {
  const { sky, colors, random } = tagBackground(key, tags, light);
  const angle = -11 - Math.round(random('orbit') * 7);
  return (
    sky +
    `<g transform="rotate(${angle} 600 315)">
    <ellipse cx="600" cy="315" rx="537" ry="171" fill="none" stroke="${light ? '#7995ce' : '#e2eeff'}" stroke-width="2" opacity=".5"/>
    <circle cx="63" cy="315" r="7" fill="${colors[0]}"/>
    <circle cx="1137" cy="315" r="7" fill="${colors.at(-1)}"/>
  </g>
  <path fill="#ffb535" d="M166 150q3 27 25 29-22 2-25 29-3-27-25-29 22-2 25-29ZM1026 340q3 24 22 26-19 2-22 26-3-24-22-26 19-2 22-26Z"/>`
  );
}

// Match specific subjects before broader tags shared by many talks.
const talkGlyphs: [RegExp, string][] = [
  [/career advice/, 'M-30 15H-10V-5H10V-25H30M10-25H30V-5'],
  [/visual novels/, 'M-28 0H-16V-14H0V-30H16V-2H30V14H14V28H-14V14H-28Z'],
  [/medical/, 'M-30-10H-10V-30H10V-10H30V10H10V30H-10V10H-30Z'],
  [/agent/, 'M-30-16H30V22H-30ZM0-16V-30M-10-30H10M-12-4V10M12-4V10'],
  [/game|level generation|procedural/, 'M-30-15H30V15H-30ZM-22 0H-6M-14-8V8M8 4H14M16-5H22'],
  [
    /research|sovereign|national capability/,
    'M-16-30H16M-8-30V0H-18V12H-28V26H28V12H18V0H8V-30M-18 12H18',
  ],
  [/reinforcement|training|reasoning/, 'M-28 26V8H-16V26ZM-6 26V-8H6V26ZM16 26V-26H28V26Z'],
  [/prompt/, 'M-30-20H30V14H0V24H-14V14H-30ZM-16-4H16'],
  [/judge/, 'M-20-26H20V0H12V10H-12V0H-20ZM0 10V25M-16 25H16M-20-20H-30V-5H-20M20-20H30V-5H20'],
  [/open source/, 'M-24-24H24V24H-24ZM-12-12H12V12H-12ZM-34 0H-24M24 0H34M0-34V-24M0 24V34'],
];

export function talkDecoration(key: string, tags: readonly string[], light: boolean) {
  const { sky, colors, random, topics } = tagBackground(key, tags, light);
  const glyph =
    talkGlyphs.find(([pattern]) => topics.some(topic => pattern.test(topic)))?.[1] ??
    'M-8-20H-20V-8H-32V8H-20V20H-8M8-20H20V-8H32V8H20V20H8';
  const positions = [
    [138, 176],
    [148, 423],
    [1050, 203],
    [1062, 454],
  ] as const;
  const marks = positions.map(([x, y], i) => {
    const color = colors[i % colors.length];
    const shape =
      i === 0 || i === 3
        ? '<path d="M-42 16h31M-20 0h39M8-16h34" stroke-width="9"/>'
        : `<path d="${glyph}" stroke-width="6"/>`;
    return `<g transform="translate(${x} ${y + Math.round(random('step' + i) * 50) - 25})" stroke="${color}">${shape}</g>`;
  });
  return sky + `<g fill="none" stroke-linejoin="round" opacity=".42">${marks.join('')}</g>`;
}

function decoration(
  key: string,
  tags: readonly string[],
  light: boolean,
  projectShapes?: readonly Motif[]
) {
  const { sky, colors, random, topics } = tagBackground(key, tags, light);
  const pool = projectShapes
    ? [...projectShapes]
    : [
        ...new Set(
          topics.flatMap(tag => (Object.hasOwn(families, tag) ? (families[tag] ?? []) : []))
        ),
      ];
  if (!pool.length) pool.push('compass', 'layers', 'orbit', 'constellation');
  // Keep the subject and the upper-right badge clear, even at thumbnail size.
  const slots = projectShapes
    ? ([
        [170, 183, false],
        [141, 431, false],
        [1053, 216, false],
        [1070, 474, false],
      ] as const)
    : ([
        [145, 165],
        [112, 375],
        [187, 507],
        [244, 85, true],
        [844, 58, true],
        [1075, 265],
        [1064, 468],
        [933, 552, true],
      ] as const);
  const choices = [...pool];
  let nextColor = Math.floor(random('color') * colors.length);
  const marks = slots.map(([x, y, small], i) => {
    if (!choices.length) choices.push(...pool);
    const motif = small
      ? 'spark'
      : (choices.splice(Math.floor(random('shape' + i) * choices.length), 1)[0] ?? 'compass');
    const scale = (projectShapes ? 0.58 : small ? 0.32 : 0.7) + random('scale' + i) * 0.33;
    const angle = Math.round(random('angle' + i) * 34 - 17);
    const color = small ? (light ? '#da8615' : '#ffc663') : colors[nextColor++ % colors.length];
    const dx = Math.round(x + random('x' + i) * 64 - 32);
    const dy = Math.round(y + random('y' + i) * 52 - 26);
    return `<g transform="translate(${dx} ${dy}) rotate(${angle}) scale(${scale.toFixed(2)})" color="${color}" stroke="currentColor" opacity="${small ? 0.56 : light ? 0.32 : 0.39}">${motifs[motif]}</g>`;
  });
  return `${sky}<g fill="none" stroke-width="${projectShapes ? 5 : 4}" stroke-linecap="round" stroke-linejoin="round">${marks.join('')}</g>`;
}
