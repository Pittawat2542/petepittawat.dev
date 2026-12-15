import type { Locale } from './locale.ts';

export type Translate = (en: string, th: string) => string;

export function escapeXml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

// Standalone SVGs inherit color-scheme, but not the page's custom properties.
// Match brand.css and the sky behind the article's cover illustration.
export function diagramThemeCss(surfaceVar = '--empty') {
  return `svg { --sky:#e3eeff; --center:#fbfdff; --ink:#142038; --body:#465268; --accent:#2c61ce; --line:#4878cf; --rim:#a8c5f5; ${surfaceVar}:#fbfdff }
  @media(prefers-color-scheme:dark) {
    svg { --sky:#080f1d; --center:#162d56; --ink:#f4f7fd; --body:#cad6ec; --accent:#9fbbee; --line:#80aaf4; --rim:#395987; ${surfaceVar}:#101e36 }
  }`;
}

export const DIAGRAM_SHARED_DEFS = `<radialGradient id="sky" r="69%"><stop stop-color="var(--center)"/><stop offset="1" stop-color="var(--sky)"/></radialGradient>
  <linearGradient id="ice" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bad6ff"/></linearGradient>
  <linearGradient id="blue" x2=".35" y2="1"><stop stop-color="#3974e9"/><stop offset="1" stop-color="#214fae"/></linearGradient>
  <marker id="arrow" markerWidth="5" markerHeight="5" refX="5" refY="3" viewBox="0 0 6 6" orient="auto"><path d="M0 0 6 3 0 6 1.5 3Z" fill="var(--line)"/></marker>
  <path id="spark" fill="#ffb640" d="M0-15Q2-2 14 0Q2 2 0 15Q-2 2-14 0Q-2-2 0-15"/>`;

export function renderDiagramSvg({
  height,
  lang,
  styles,
  defs,
  body,
  title,
  description,
}: {
  height: number;
  lang: Locale;
  styles: string;
  defs: string;
  body: string;
  title?: string | undefined;
  description?: string | undefined;
}) {
  const metadata =
    (title ? `<title>${escapeXml(title)}</title>` : '') +
    (description ? `<desc>${escapeXml(description)}</desc>` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${height}" lang="${lang}" role="img">
${metadata}<style>
${styles}
</style>
<defs>
  ${defs}
</defs>
<rect width="900" height="${height}" fill="url(#sky)"/>
${body}
</svg>`;
}

export function diagram(
  height: number,
  draw: (t: Translate) => string,
  metadata?: { title?: readonly [string, string]; description?: readonly [string, string] }
) {
  return (lang: Locale) => {
    const t: Translate = (en, th) => (lang === 'th' ? th : en);
    return renderDiagramSvg({
      height,
      lang,
      title: metadata?.title ? t(...metadata.title) : undefined,
      description: metadata?.description ? t(...metadata.description) : undefined,
      styles: `  ${diagramThemeCss()}
  text { font-family:Anuphan,system-ui,sans-serif; font-weight:650; text-anchor:middle; fill:var(--ink) }
  .head { font-weight:750; letter-spacing:-.6px }
  .body { font-family:Krub,system-ui,sans-serif; font-weight:500; fill:var(--body) }
  .accent { fill:var(--accent); font-weight:750 }
  .white { fill:white }
  .navy { fill:#142e63 }
  .wire { fill:none; stroke:var(--line); stroke-width:3; stroke-linejoin:round; stroke-linecap:round }`,
      defs: `${DIAGRAM_SHARED_DEFS}
  <linearGradient id="violet" x2=".35" y2="1"><stop stop-color="#8160de"/><stop offset="1" stop-color="#5435ae"/></linearGradient>
  <linearGradient id="mint" x2="0" y2="1"><stop stop-color="#bcf9ef"/><stop offset="1" stop-color="#76dfcd"/></linearGradient>`,
      body: `<path d="M38 83h.1M96 49h.1M815 53h.1M861 103h.1M46 ${height - 48}h.1M843 ${height - 35}h.1" stroke="var(--rim)" stroke-width="6" stroke-linecap="round"/>
<use href="#spark" x="66" y="62"/><use href="#spark" x="833" y="${height - 65}"/>
${draw(t)}`,
    });
  };
}

export function label(x: number, y: number, value: string, size = 26, style = '') {
  return `<text x="${x}" y="${y}" dy=".34em" class="${style}" font-size="${size}">${escapeXml(value)}</text>`;
}

export type Surface = 'blue' | 'violet' | 'mint' | 'ice' | 'empty';
export function box(x: number, y: number, w: number, h: number, color: Surface, r = 15) {
  const panel = color === 'empty';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${panel ? 'var(--empty)' : `url(#${color})`}" stroke="${panel ? 'var(--rim)' : '#719fea'}" stroke-width="2.5"/>`;
}

export function line(d: string, arrow = false) {
  return `<path class="wire" d="${d}"${arrow ? ' marker-end="url(#arrow)"' : ''}/>`;
}
