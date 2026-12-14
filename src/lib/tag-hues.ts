// OKLCH hues keep each topic consistent across cover images and color schemes.
export const tagHues: Readonly<Record<string, number>> = {
  AI: 295,
  Agents: 322,
  Books: 72,
  'Computer Science': 260,
  Dart: 180,
  'Data Science': 208,
  Flutter: 238,
  General: 248,
  HTML: 36,
  JavaScript: 268,
  MCP: 275,
  Medical: 160,
  Movie: 348,
  News: 12,
  'Operating Systems': 220,
  Philosophy: 306,
  Product: 335,
  Python: 88,
  Reasoning: 285,
  Review: 58,
  Tutorial: 145,
  Typhoon: 197,
  Web: 46,
  Workflow: 125,
};

// Additional collection topics keep the same hue across sorting, filtering and pages.
export function topicHue(tag: string) {
  const knownHue = Object.hasOwn(tagHues, tag) ? tagHues[tag] : undefined;
  if (typeof knownHue === 'number') return knownHue;
  let hue = 0;
  for (const character of tag.toLowerCase()) hue = (hue * 31 + character.charCodeAt(0)) % 360;
  return hue;
}
