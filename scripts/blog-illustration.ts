import {
  blogDecoration,
  projectDecoration,
  publicationDecoration,
  talkDecoration,
} from './blog-decoration.ts';
import { readIllustration } from './read-illustration.ts';
import { renderCardVisualSvg, type CardVisualSpec } from '../src/lib/card-visual/index.ts';

type Mode = 'light' | 'dark';

export function composeIllustration(art: string, mode: Mode, decoration = '') {
  const light = mode === 'light';
  const stars = Array.from({ length: 94 }, (_, i) => {
    const x = (i * 7919) % 1200;
    const y = (i * i * 37 + 77 * i + 43) % 630;
    return `<circle cx="${x}" cy="${y}" r="${1 + (i % 4) * 0.45}" opacity="${0.12 + (i % 6) * 0.05}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <radialGradient id="sky" cx="50%" r="45%">
      <stop stop-color="${light ? '#ffffff' : '#2e4563'}"/>
      <stop offset="1" stop-color="${light ? '#e3eeff' : '#080f1d'}"/>
    </radialGradient>
    <rect width="1200" height="630" fill="url(#sky)"/>
    <g fill="${light ? '#4879be' : '#e0edff'}">${stars}</g>
    ${decoration}<g transform="translate(200 35)">${art}</g>
  </svg>`;
}

export async function cardArtwork(
  spec: CardVisualSpec,
  mode: 'light' | 'dark',
  tags: readonly string[] = []
) {
  if (spec.collection === 'publications') {
    const art = await readIllustration(spec.slug, spec.collection);
    if (art) {
      return composeIllustration(
        art,
        mode,
        publicationDecoration(spec.slug, spec.tags, mode === 'light')
      );
    }
  }
  if (spec.collection === 'projects' || spec.collection === 'talks') {
    const art = await readIllustration(spec.slug, spec.collection);
    if (art) {
      const decoration =
        spec.collection === 'talks'
          ? talkDecoration(spec.slug, spec.tags, mode === 'light')
          : projectDecoration(spec.slug, spec.type, spec.tags, mode === 'light');
      return composeIllustration(art, mode, decoration);
    }
  }
  // blogCardSpec keeps the original translation key in title and normalizes id.
  const art = spec.collection === 'blog' && (await readIllustration(spec.title));
  return art
    ? composeIllustration(art, mode, blogDecoration(spec.title, tags, mode === 'light'))
    : renderCardVisualSvg(spec, mode);
}
