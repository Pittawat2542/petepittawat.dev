import { blogFamily, blogTemplates } from './blog-templates.ts';
import type { CardVisualCollection, CardVisualMode, CardVisualSpec } from './index.ts';

// Background, two gradient pairs, and a contrasting highlight.
const palettes = [
  ['#100f36', '#55f5ff', '#2750ef', '#ff99f9', '#8932ee', '#fff69a'],
  ['#201129', '#ffce72', '#ff512c', '#ff77b5', '#b50b64', '#92f8ec'],
  ['#062d32', '#cafa61', '#11c984', '#60f8ee', '#007ba7', '#ffb567'],
  ['#190e37', '#ffd3fb', '#de3cff', '#a289ff', '#4b28d5', '#63ffe2'],
  ['#102445', '#fffaad', '#ff9428', '#80dbff', '#2063fe', '#ff728e'],
  ['#330d2f', '#ffb596', '#fc235c', '#ffd95a', '#f26627', '#ccbcff'],
  ['#102130', '#b1fff8', '#09b2cf', '#ffb699', '#fe566a', '#fff0c7'],
  ['#1d1949', '#f1fd87', '#96c624', '#a9a2ff', '#663fea', '#ff96db'],
  ['#301736', '#ffa8cb', '#e44079', '#77f4fb', '#2272f1', '#ffe591'],
  ['#06223c', '#98ffbb', '#00b29a', '#759aff', '#3b33d6', '#f7ffaf'],
  ['#28203c', '#ffc76a', '#ff613d', '#dcc0ff', '#8442e0', '#faffca'],
  ['#211435', '#46ffdf', '#069984', '#ffd099', '#ff7865', '#ffa4ff'],
] as const;

// All silhouettes share a local origin and a nominal radius of 100.
const shapes = {
  tile: 'M-64 -96H64Q96 -96 96 -64V64Q96 96 64 96H-64Q-96 96 -96 64V-64Q-96 -96 -64 -96Z',
  hex: 'M-52 -90H52L104 0L52 90H-52L-104 0Z',
  elbow: 'M-96 -96H-18V18H96V96H-96Z',
  lens: 'M-126 0Q0 -178 126 0Q0 178 -126 0Z',
  crescent: 'M54 -84A100 100 0 1 0 54 84A86 86 0 0 1 54 -84Z',
  fan: 'M-100 100V-100A200 200 0 0 1 100 100Z',
  burst:
    'M0 -110L26 -62L78 -78L62 -26L110 0L62 26L78 78L26 62L0 110L-26 62L-78 78L-62 26L-110 0L-62 -26L-78 -78L-26 -62Z',
  disc: 'M-100 0A100 100 0 1 0 100 0A100 100 0 1 0 -100 0Z',
  ring: 'M-100 0A100 100 0 1 0 100 0A100 100 0 1 0 -100 0ZM-53 0A53 53 0 1 0 53 0A53 53 0 1 0 -53 0Z',
  arch: 'M-100 86V0A100 100 0 0 1 100 0V86H35V0A35 35 0 0 0 -35 0V86Z',
  peak: 'M-104 88L-16 -91Q0 -123 16 -91L104 88Q111 103 91 103H-91Q-111 103 -104 88Z',
  steps: 'M-96 -96H96V-32H32V32H-32V96H-96Z',
  pill: 'M-72 -54H72A54 54 0 0 1 72 54H-72A54 54 0 0 1 -72 -54Z',
  quadrant: 'M-100 -100H100Q100 100 -100 100Z',
  leaf: 'M-96 -96H8Q96 -96 96 -8V96H-8Q-96 96 -96 8Z',
  star: 'M0 -111Q10 -10 111 0Q10 10 0 111Q-10 10 -111 0Q-10 -10 0 -111Z',
  wave: 'M-110 -60Q-55 -126 0 -60T110 -60V60Q55 126 0 60T-110 60Z',
  bloom: 'M0 -80A57 57 0 0 1 80 0A57 57 0 0 1 0 80A57 57 0 0 1 -80 0A57 57 0 0 1 0 -80Z',
};

type Placement = readonly [
  shape: keyof typeof shapes,
  x: number,
  y: number,
  radius: number,
  rotation: number,
];
export type Template = readonly [
  name: string,
  angle: number,
  stripe: Placement,
  primary: Placement,
  secondary: Placement,
  accent: Placement,
  satellite: Placement,
];

// Coordinates are relative to the canvas center. Each row is a complete composition.
// Changing the order or count reassigns existing cards.
const templates = {
  projects: [
    [
      'Switchback',
      8,
      ['ring', -274, 0, 155, 0],
      ['steps', -115, 0, 190, 0],
      ['steps', 102, 0, 190, 180],
      ['disc', 93, -116, 43, 0],
      ['star', -108, 120, 40, 0],
    ],
    [
      'Bridge',
      0,
      ['arch', 245, 0, 162, 0],
      ['arch', -142, 0, 167, 0],
      ['arch', 140, 26, 137, 180],
      ['disc', -142, 79, 45, 0],
      ['disc', 140, -51, 35, 0],
    ],
    [
      'Pinwheel',
      15,
      ['ring', 230, 0, 176, 0],
      ['leaf', -102, -102, 101, 0],
      ['leaf', 102, 102, 101, 0],
      ['leaf', 102, -102, 101, 90],
      ['leaf', -102, 102, 101, 90],
    ],
    [
      'Ladder',
      -25,
      ['steps', 226, 10, 166, 180],
      ['pill', -144, -123, 108, 0],
      ['pill', -12, 18, 108, 0],
      ['pill', 116, 151, 87, 0],
      ['disc', 169, -108, 56, 0],
    ],
    [
      'Arcade',
      5,
      ['arch', -274, 0, 144, 0],
      ['arch', -64, 0, 190, 0],
      ['arch', -64, 65, 120, 0],
      ['disc', 170, 47, 87, 0],
      ['star', 275, -90, 49, 0],
    ],
    [
      'Keystone',
      -19,
      ['peak', -201, 0, 164, 180],
      ['peak', -89, 0, 165, 180],
      ['peak', 136, 0, 165, 0],
      ['star', -188, 93, 63, 0],
      ['disc', 258, -103, 48, 0],
    ],
    [
      'Mosaic',
      -8,
      ['steps', 245, 0, 151, 180],
      ['quadrant', -110, -54, 127, 0],
      ['quadrant', 104, 54, 127, 180],
      ['bloom', 115, -133, 62, 0],
      ['disc', -134, 151, 55, 0],
    ],
    [
      'Fold',
      -18,
      ['leaf', 237, 0, 134, 45],
      ['leaf', -124, 0, 142, 45],
      ['leaf', 126, 0, 142, 45],
      ['leaf', 0, 0, 84, 45],
      ['star', -322, -95, 46, 0],
    ],
    [
      'Honeycomb',
      0,
      ['hex', 252, 54, 129, 0],
      ['hex', -109, -66, 125, 0],
      ['hex', 93, 46, 125, 0],
      ['hex', -110, 142, 85, 0],
      ['hex', 89, -153, 80, 0],
    ],
    [
      'Brackets',
      -8,
      ['tile', -242, 6, 126, 0],
      ['elbow', -109, 20, 168, 0],
      ['elbow', 109, -20, 168, 180],
      ['tile', 0, 0, 63, 0],
      ['disc', 325, 87, 39, 0],
    ],
    [
      'Stack',
      0,
      ['steps', 243, -21, 161, 180],
      ['tile', -118, -47, 146, 0],
      ['tile', 50, 41, 144, 0],
      ['tile', 186, 112, 76, 0],
      ['star', 217, -106, 56, 0],
    ],
    [
      'Joint',
      9,
      ['hex', -252, -64, 109, 0],
      ['tile', -145, 0, 133, 45],
      ['tile', 145, 0, 133, 45],
      ['hex', 0, 0, 90, 0],
      ['disc', 310, -105, 44, 0],
    ],
    [
      'Scaffold',
      0,
      ['tile', -228, 0, 169, 0],
      ['elbow', -120, 0, 180, 0],
      ['steps', 117, 0, 180, 180],
      ['disc', -38, -80, 74, 0],
      ['tile', 225, -128, 48, 0],
    ],
    [
      'Rotor',
      -12,
      ['disc', 257, 0, 157, 0],
      ['fan', -100, -100, 95, -90],
      ['fan', 100, 100, 95, 90],
      ['fan', 100, -100, 95, 0],
      ['fan', -100, 100, 95, 180],
    ],
    [
      'Socket',
      0,
      ['ring', 248, -15, 149, 0],
      ['hex', -124, 0, 187, 0],
      ['tile', 123, 0, 134, 0],
      ['ring', 123, 0, 95, 0],
      ['hex', -124, 0, 72, 0],
    ],
    [
      'Gateway',
      -6,
      ['arch', -252, 0, 166, 0],
      ['arch', -103, 0, 176, 0],
      ['tile', 189, 46, 109, 0],
      ['pill', -104, 63, 47, 90],
      ['disc', 189, -119, 48, 0],
    ],
  ],
  publications: [
    [
      'Eclipse',
      -20,
      ['disc', 285, -48, 145, 0],
      ['disc', -114, 0, 182, 0],
      ['ring', 135, 12, 159, 0],
      ['star', 135, 12, 54, 0],
      ['disc', -326, 82, 40, 0],
    ],
    [
      'Bloom',
      10,
      ['disc', -241, -24, 139, 0],
      ['bloom', -98, 0, 172, 0],
      ['leaf', 149, 12, 132, 0],
      ['disc', -98, 0, 62, 0],
      ['star', 312, -102, 53, 0],
    ],
    [
      'Summit',
      -15,
      ['peak', 216, 0, 168, 0],
      ['peak', -96, -11, 175, 0],
      ['peak', 112, 39, 124, 0],
      ['disc', 68, -136, 48, 0],
      ['star', -310, 24, 44, 0],
    ],
    [
      'Halo',
      -30,
      ['ring', -255, -6, 142, 0],
      ['ring', -47, 0, 199, 0],
      ['star', -46, 0, 91, 0],
      ['disc', 157, -81, 62, 0],
      ['disc', 295, 59, 40, 0],
    ],
    [
      'Transit',
      12,
      ['disc', -270, 0, 135, 0],
      ['ring', -144, 0, 162, 0],
      ['disc', 147, 0, 141, 0],
      ['pill', 0, 0, 100, -24],
      ['star', 326, -80, 45, 0],
    ],
    [
      'Petals',
      -10,
      ['bloom', 256, 0, 135, 0],
      ['leaf', -148, 0, 142, 0],
      ['leaf', 148, 0, 142, 90],
      ['star', 0, 32, 74, 0],
      ['disc', -355, -74, 40, 0],
    ],
    [
      'Orbit',
      15,
      ['disc', 257, -42, 151, 0],
      ['disc', -60, 0, 183, 0],
      ['ring', 132, 31, 119, 0],
      ['disc', 132, 31, 36, 0],
      ['ring', -290, -66, 55, 0],
    ],
    [
      'Solstice',
      9,
      ['ring', -240, 0, 163, 0],
      ['star', -105, 0, 180, 0],
      ['bloom', 139, 0, 135, 0],
      ['disc', 139, 0, 48, 0],
      ['disc', -318, 89, 36, 0],
    ],
    [
      'Aperture',
      -14,
      ['ring', 260, 0, 139, 0],
      ['lens', 0, 0, 224, 0],
      ['disc', 0, 0, 137, 0],
      ['star', 0, 0, 86, 0],
      ['disc', -297, -95, 42, 0],
    ],
    [
      'Phase',
      16,
      ['disc', -258, 0, 145, 0],
      ['crescent', -120, 0, 178, 0],
      ['crescent', 120, 0, 178, 180],
      ['disc', 0, 0, 84, 0],
      ['star', -5, -156, 44, 0],
    ],
    [
      'Spectrum',
      -24,
      ['lens', 225, 0, 145, 90],
      ['lens', -170, 0, 147, 90],
      ['lens', 0, 0, 147, 90],
      ['lens', 170, 0, 147, 90],
      ['disc', 0, 0, 55, 0],
    ],
    [
      'Binary',
      10,
      ['ring', -239, -34, 129, 0],
      ['ring', -128, 0, 165, 0],
      ['ring', 128, 0, 165, 0],
      ['disc', -128, 0, 55, 0],
      ['star', 128, 0, 65, 0],
    ],
    [
      'Parallax',
      -12,
      ['disc', 230, 0, 174, 0],
      ['crescent', -99, 0, 190, 0],
      ['disc', 89, 0, 135, 0],
      ['ring', 217, -87, 70, 0],
      ['disc', 11, 172, 29, 0],
    ],
    [
      'Prism',
      18,
      ['peak', -259, 21, 120, 0],
      ['peak', -68, 0, 182, 0],
      ['lens', 113, 65, 131, -18],
      ['disc', 171, -123, 52, 0],
      ['star', -254, -79, 44, 0],
    ],
    [
      'Nucleus',
      -32,
      ['bloom', 235, 0, 151, 0],
      ['bloom', -45, 0, 176, 45],
      ['ring', -45, 0, 135, 0],
      ['disc', -45, 0, 45, 0],
      ['star', -296, 79, 45, 0],
    ],
    [
      'Meridian',
      8,
      ['lens', -240, 0, 154, 0],
      ['disc', -121, 0, 172, 0],
      ['lens', 110, 0, 154, 90],
      ['disc', 110, 0, 69, 0],
      ['ring', 293, -57, 52, 0],
    ],
  ],
  talks: [
    [
      'Tandem',
      -27,
      ['pill', 254, 44, 137, -35],
      ['pill', -143, 0, 165, -45],
      ['pill', 76, 0, 165, -45],
      ['pill', 261, 41, 101, -45],
      ['disc', -309, -100, 49, 0],
    ],
    [
      'Ripple',
      -12,
      ['wave', -236, 0, 152, 0],
      ['wave', -75, -52, 159, 0],
      ['wave', 102, 67, 147, 180],
      ['star', 189, -97, 67, 0],
      ['disc', -261, 126, 37, 0],
    ],
    [
      'Dusk',
      4,
      ['disc', 240, -40, 144, 0],
      ['disc', -77, -36, 155, 0],
      ['wave', 31, 76, 182, 0],
      ['star', 175, -101, 68, 0],
      ['disc', -302, 72, 38, 0],
    ],
    [
      'Duet',
      -22,
      ['leaf', -250, 24, 143, 0],
      ['quadrant', -113, -4, 164, 180],
      ['quadrant', 116, 4, 164, 0],
      ['disc', 0, 0, 74, 0],
      ['star', 303, 98, 49, 0],
    ],
    [
      'Comet',
      -34,
      ['pill', -261, 97, 139, -28],
      ['pill', -81, 23, 182, -28],
      ['disc', 152, -56, 131, 0],
      ['star', 151, -56, 74, 0],
      ['disc', -249, -104, 39, 0],
    ],
    [
      'Tide',
      12,
      ['wave', 230, 18, 144, 0],
      ['wave', -130, 0, 147, 90],
      ['wave', 124, 0, 147, -90],
      ['disc', 0, 0, 76, 0],
      ['star', -325, -82, 53, 0],
    ],
    [
      'Pulse',
      -20,
      ['pill', 256, 0, 139, 90],
      ['pill', -132, 0, 151, 90],
      ['pill', 41, 0, 113, 90],
      ['pill', 181, 0, 81, 90],
      ['disc', -286, 0, 46, 0],
    ],
    [
      'Balance',
      0,
      ['disc', -242, -32, 137, 0],
      ['arch', -103, 7, 168, 180],
      ['disc', 142, 28, 137, 0],
      ['disc', -103, -66, 42, 0],
      ['star', 288, -117, 49, 0],
    ],
    [
      'Resonance',
      0,
      ['arch', 258, 0, 154, 90],
      ['arch', -138, 0, 162, -90],
      ['arch', 138, 0, 162, 90],
      ['burst', 0, 0, 100, 0],
      ['disc', -356, 0, 36, 0],
    ],
    [
      'Chorus',
      -5,
      ['wave', -245, 0, 142, 0],
      ['pill', -71, 0, 163, 90],
      ['pill', 96, 0, 124, 90],
      ['pill', 227, 0, 78, 90],
      ['pill', -222, 0, 91, 90],
    ],
    [
      'Fanfare',
      -10,
      ['fan', 245, 5, 152, 0],
      ['fan', -105, 0, 165, 0],
      ['fan', 104, 0, 165, 180],
      ['burst', -143, 67, 65, 0],
      ['disc', 148, -75, 52, 0],
    ],
    [
      'Echo',
      0,
      ['arch', 288, 0, 170, 90],
      ['arch', 65, 0, 193, 90],
      ['arch', -77, 0, 134, 90],
      ['disc', -199, 0, 72, 0],
      ['star', -294, -136, 43, 0],
    ],
    [
      'Signal',
      6,
      ['burst', -255, 0, 132, 0],
      ['burst', -104, 0, 169, 0],
      ['pill', 184, -71, 105, 0],
      ['pill', 151, 68, 85, 0],
      ['disc', 322, 68, 42, 0],
    ],
    [
      'Cadence',
      -7,
      ['pill', -251, 0, 140, 90],
      ['wave', -107, -60, 135, 0],
      ['wave', 107, 60, 135, 0],
      ['disc', 155, -119, 50, 0],
      ['disc', -155, 119, 50, 0],
    ],
    [
      'Refrain',
      0,
      ['ring', 246, 0, 153, 0],
      ['pill', -104, -87, 142, 0],
      ['pill', 104, 87, 142, 0],
      ['burst', 204, -87, 78, 0],
      ['disc', -204, 87, 72, 0],
    ],
    [
      'Broadcast',
      -15,
      ['disc', -268, 36, 128, 0],
      ['fan', 54, -6, 177, 0],
      ['disc', -136, 42, 118, 0],
      ['burst', 98, -65, 78, 0],
      ['star', 273, -71, 45, 0],
    ],
  ],
} as const satisfies Record<Exclude<CardVisualCollection, 'blog'>, readonly Template[]>;

const layoutFamilies = { ...templates, ...blogTemplates };
type Motif = keyof typeof layoutFamilies;
function renderMotif(collection: Motif) {
  switch (collection) {
    case 'ai':
      return Array.from({ length: 5 }, (_, i) => {
        const y = (i - 2) * 80;
        return `<path d="M-530 ${y}L-365 ${-y / 2}L-178 ${y}M530 ${y}L365 ${-y / 2}L178 ${y}"/>
          <circle cx="-530" cy="${y}" r="9"/><circle cx="530" cy="${y}" r="9"/>`;
      }).join('');
    case 'math':
      return Array.from(
        { length: 8 },
        (_, i) =>
          `<rect x="-384" y="-160" width="768" height="320" transform="rotate(${i * 5 - 18})"/>`
      ).join('');
    case 'code':
      return Array.from(
        { length: 6 },
        (_, i) =>
          `<rect x="${-500 + i * 25}" y="${-190 + i * 17}" width="${1000 - i * 50}" height="${380 - i * 34}" rx="24"/>`
      ).join('');
    case 'research':
      return Array.from(
        { length: 7 },
        (_, i) => `<ellipse rx="475" ry="148" transform="rotate(${i * 6 - 18})"/>`
      ).join('');
    case 'reflection':
      return Array.from(
        { length: 8 },
        (_, i) =>
          `<path transform="scale(${1 - i * 0.045})" d="M-505 0C-400 -390 -90 20 190 -160S600 130 377 166S-600 360 -505 0Z"/>`
      ).join('');
    case 'life':
      return Array.from(
        { length: 9 },
        (_, i) => `<path d="M-610 ${i * 25}Q-335 -230 -60 0T610 ${-130 + i * 27}"/>`
      ).join('');
    case 'projects':
      return Array.from({ length: 7 }, (_, i) => {
        const x = 475 - i * 19;
        const y = 30 + i * 23;
        return `<path d="M-660 ${y}H${-x}l84 -84H0M660 ${-y}H${x}l-84 84H0"/>
          <circle cx="${x}" cy="${-y}" r="5"/><circle cx="${-x}" cy="${y}" r="5"/>`;
      }).join('');
    case 'publications':
      return Array.from(
        { length: 9 },
        (_, i) =>
          `<ellipse rx="${365 + i * 21}" ry="${155 + i * 10}" transform="rotate(${i * 2})"/>`
      ).join('');
    case 'talks':
      return Array.from({ length: 13 }, (_, i) => {
        const spread = (i - 6) * 38;
        return `<path d="M-660 0Q-455 ${spread} -275 0T85 0T445 0T805 0"/>`;
      }).join('');
  }
}

export function renderCardVisualSvg(
  { seed, collection, slug }: CardVisualSpec,
  mode: CardVisualMode = 'dark'
) {
  const daylight = mode === 'light';
  // Fold two parts of the item hash together to spread related IDs across layouts.
  const motif = collection === 'blog' ? blogFamily(slug) : collection;
  const layouts = layoutFamilies[motif];
  const [name, angle, stripe, main, companion, detail, satellite] =
    layouts[((seed >>> 24) ^ (seed >>> 12)) % layouts.length] ?? layouts[0];
  const [base, light, primary, soft, secondary, accent] =
    palettes[seed % palettes.length] ?? palettes[0];
  const stripeAngle = 31 + ((seed >>> 8) % 9);
  const lineOpacity = (26 + ((seed >>> 16) % 7)) / 100;
  const materials = {
    primary: [light, primary],
    secondary: [soft, secondary],
    accent: [accent, light],
    satellite: [soft, secondary],
  } as const;

  // Apply the lighting after rotating each silhouette so the faces share one light source.
  function shape(
    [kind, x, y, size, rotation]: Placement,
    material: keyof typeof materials | 'stripe'
  ) {
    const path = shapes[kind];
    const face = `<path transform="rotate(${rotation}) scale(${size / 100})" d="${path}"/>`;
    if (material === 'stripe') {
      return `<g transform="translate(${x} ${y})" fill="url(#stripe)" opacity=".65">${face}</g>`;
    }
    const [start, end] = materials[material];
    return `<g transform="translate(${x} ${y})">
      <defs>
        <g id="${material}-face">${face}</g>
        <radialGradient id="${material}" gradientUnits="userSpaceOnUse" gradientTransform="rotate(${-rotation})" cx="-44" cy="-61" r="183">
          <stop stop-color="#fff" stop-opacity=".94"/>
          <stop offset=".21" stop-color="${start}"/>
          <stop offset=".83" stop-color="${end}"/>
          <stop offset="1" stop-color="${start}"/>
        </radialGradient>
      </defs>
      <use href="#${material}-face" y="18" fill="${daylight ? base : '#050419'}" opacity="${daylight ? '.24' : '.52'}" filter="url(#shadow)"/>
      <use href="#${material}-face" y="6" fill="url(#${material})"/>
      <use href="#${material}-face" y="6" fill="#0b052c" opacity="${daylight ? '.18' : '.38'}"/>
      <use href="#${material}-face" fill="url(#${material})" stroke="url(#rim)" stroke-width="1.3" stroke-linejoin="round"/>
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="rim" x2=".4" y2="1">
      <stop stop-color="white" stop-opacity=".9"/>
      <stop offset=".58" stop-color="white" stop-opacity=".08"/>
      <stop offset="1" stop-color="white" stop-opacity=".55"/>
    </linearGradient>
    <filter id="shadow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="12"/>
    </filter>
    <radialGradient id="halo">
      <stop stop-color="${primary}" stop-opacity="${daylight ? '.26' : '.52'}"/><stop offset="1" stop-color="${primary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bounce">
      <stop stop-color="${secondary}" stop-opacity="${daylight ? '.21' : '.44'}"/><stop offset="1" stop-color="${secondary}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="stripe" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(${stripeAngle})">
      <path d="M0 3H12" stroke="${daylight ? secondary : accent}" stroke-width="3"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="${daylight ? '#faf9ff' : base}"/>
  <g transform="translate(600 315)" data-template="${name}" fill="none" fill-rule="evenodd">
    <ellipse cx="-220" cy="80" rx="580" ry="460" fill="url(#halo)"/>
    <ellipse cx="240" cy="-100" rx="470" ry="410" fill="url(#bounce)"/>
    <g stroke="${daylight ? base : soft}" stroke-opacity="${lineOpacity}" stroke-width="1.5" transform="rotate(${angle})">${renderMotif(motif)}</g>
    ${shape(stripe, 'stripe')}
    ${shape(main, 'primary')}
    ${shape(companion, 'secondary')}
    ${shape(detail, 'accent')}
    ${shape(satellite, 'satellite')}
  </g>
</svg>`;
}
