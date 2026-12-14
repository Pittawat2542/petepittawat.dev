export type Language = 'en' | 'th';
type Translate = (en: string, th: string) => string;

// Standalone SVGs inherit color-scheme, but not the page's CSS variables.
// Match brand.css and the sky behind the article's cover illustration.
const styles = `
svg {
  --sky:#e3eeff; --center:#fbfdff; --ink:#142038; --body:#465268;
  --accent:#2c61ce; --line:#4878cf; --rim:#a8c5f5; --paper:#fbfdff;
}
@media (prefers-color-scheme:dark) {
  svg {
    --sky:#080f1d; --center:#162d56; --ink:#f4f7fd; --body:#cad6ec;
    --accent:#9fbbee; --line:#80aaf4; --rim:#395987; --paper:#101e36;
  }
}
text { text-anchor:middle; font:650 26px Anuphan,system-ui,sans-serif; fill:var(--ink) }
.head { font-size:36px; font-weight:750; letter-spacing:-.5px }
.detail { font:500 22px Krub,system-ui,sans-serif; fill:var(--body) }
.key { fill:var(--accent); font-weight:700 }
.core { fill:white; font-size:42px; font-weight:750 }
.flow { fill:none; stroke:var(--line); stroke-width:3.5; stroke-linecap:round; marker-end:url(#arrow) }
.orbit { fill:none; stroke:var(--rim); stroke-width:2 }
`;

export function diagram(
  title: [string, string],
  description: [string, string],
  draw: (t: Translate) => string
) {
  return (lang: Language) => {
    const t: Translate = (en, th) =>
      (lang === 'th' ? th : en).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" lang="${lang}">
<title>${t(...title)}</title><desc>${t(...description)}</desc>
<style>${styles}</style>
<defs>
  <radialGradient id="sky" r="69%"><stop stop-color="var(--center)"/><stop offset="1" stop-color="var(--sky)"/></radialGradient>
  <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bad6ff"/></linearGradient>
  <linearGradient id="blue" x2=".4" y2="1"><stop stop-color="#3974e9"/><stop offset="1" stop-color="#2351ae"/></linearGradient>
  <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6 1.5 3Z" fill="var(--line)"/></marker>
  <path id="spark" fill="#ffb640" d="M0-14Q2-2 13 0Q2 2 0 14Q-2 2-13 0Q-2-2 0-14"/>
</defs>
<rect width="900" height="600" fill="url(#sky)"/>
<path d="M42 94h.1M79 53h.1M815 73h.1M862 127h.1M38 518h.1M845 552h.1M76 561h.1M869 494h.1" stroke="var(--rim)" stroke-linecap="round" stroke-width="5"/>
${label(450, 59, t(...title), 'head')}
${draw(t)}
</svg>`;
  };
}

export function label(x: number, y: number, text: string, style = '') {
  return `<text x="${x}" y="${y}" dy=".34em" class="${style}">${text}</text>`;
}

export function arrow(d: string) {
  return `<path class="flow" d="${d}"/>`;
}

export function hub(x: number, y: number, name = 'AI') {
  return `<g transform="translate(${x} ${y})">
    <circle class="orbit" r="72" stroke-dasharray="3 7"/>
    <circle r="60" fill="url(#blue)" stroke="#8cb6ff" stroke-width="3"/>
    <ellipse rx="85" ry="24" transform="rotate(-24)" fill="none" stroke="#91baff" stroke-width="2"/>
    <circle r="49" fill="#2c61ce"/>
    ${label(0, 0, name, 'core')}
    <use href="#spark" x="48" y="-47"/><circle cx="-64" cy="32" r="6" fill="#10b59e"/>
  </g>`;
}

const icons = {
  book: '<path fill="#87b4fc" d="M-34-15Q-16-20 0-7Q16-20 34-15L41 20Q13 16 0 28Q-13 16-41 20Z"/><path fill="url(#paper)" d="M0 22Q-13 8-36 13L-29-22Q-12-24 0-11Q12-24 29-22L36 13Q13 8 0 22ZM0-11V21"/><path d="M-23-12l13 5M-25-3l14 5M10-7l13-5M11 2l14-5"/>',
  physics:
    '<ellipse rx="31" ry="11"/><ellipse rx="31" ry="11" transform="rotate(60)"/><ellipse rx="31" ry="11" transform="rotate(-60)"/><circle r="6" fill="#ffb640"/>',
  biology:
    '<path fill="#9be9db" d="M-17 17Q-36-14 24-25Q27 33-17 17Z"/><path d="M-25 26 12-12M-5 5V-7M-5 5H9"/>',
  lab: '<path fill="url(#paper)" d="M-9-25V-6L-24 18Q-27 25-17 25H17Q27 25 24 18L9-6V-25ZM-14-25H14"/><path fill="#76e1d0" d="M-16 5Q-8 0 0 5T16 5L24 18Q27 25 17 25H-17Q-27 25-24 18Z"/>',
  economy:
    '<path fill="url(#paper)" d="M-25 23V1H-13V23ZM-6 23V-7H6V23ZM13 23V-19H25V23Z"/><path d="M-26-10 5-25M-6-28 5-25 1-15"/>',
  idea: '<path fill="#ffda74" d="M-10 12C-10 3-21 3-21-10A21 20 0 1 1 21-10C21 3 10 3 10 12Z"/><path d="M-9 19H9M-5 26H5M0 12V-1L-6-7M0-1 6-7"/>',
  code: '<path d="M-14-14-28 0-14 14M14-14 28 0 14 14M7-23-7 23"/>',
  speech:
    '<path fill="url(#paper)" d="M-15 18H-18Q-28 18-28 8V-12Q-28-22-18-22H18Q28-22 28-12V8Q28 18 18 18H-1L-15 28Z"/><path d="M-14-7H14M-14 4H4"/>',
  data: '<path fill="url(#paper)" d="M-24-16H24V17C24 29-24 29-24 17Z"/><ellipse cy="-16" rx="24" ry="9" fill="#99e6de"/><path d="M-24 0C-24 12 24 12 24 0"/>',
  model:
    '<path fill="#b7a7ff" d="M0-28 25-14V14L0 28-25 14V-14Z"/><path fill="url(#paper)" d="M0-28 25-14 0 0-25-14ZM0 0V28L25 14V-14Z"/>',
  equation: '<path d="M-26-9H-8M-17-18V0M-26 14H-8M7-11H26M7 0H26M9 10 23 24M23 10 9 24"/>',
  mind: '<path fill="url(#paper)" d="M-15 25V15C-41-20 7-44 19-12L28 4H18V17H6V25Z"/><circle cx="-4" cy="-7" r="9" fill="#b7a7ff"/>',
};

export function icon(x: number, y: number, key: keyof typeof icons, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#2c61ce" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <circle r="41" fill="url(#paper)" stroke="var(--rim)" stroke-width="2"/>
    ${icons[key]}
  </g>`;
}
