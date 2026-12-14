import { readFile } from 'node:fs/promises';
import { readIllustration } from './read-illustration.ts';

// Curate recognizable subjects independently of the order of posts in each archive.
const tagIllustrations: Record<string, string> = {
  agents: 'agentic-workflows',
  ai: 'ai-collaborator',
  books: 'review-harari-books',
  'computer-science': 'jit-compiler-vs-aot-compiler',
  dart: 'dart-cascade-notation',
  'data-science': 'clustering',
  flutter: 'flutter-hot-reload-vs-hot-restart-vs-full-restart',
  general: 'wisdom',
  html: 'html-wbr',
  javascript: 'js-event-bubbling-capture',
  mcp: 'typhoon-mcp-tutorial',
  medical: 'typhoon-sidata-plus',
  movie: 'review-digimon-adventure-last-evolution',
  news: '2016-newshub',
  'operating-systems': 'memory-partitioning',
  philosophy: 'the-silicon-mind',
  product: 'dogfooding',
  python: 'python-flask-wtform',
  reasoning: 'reasoning-model-landscape',
  review: 'review-inferno',
  tutorial: 'print-debugging',
  typhoon: 'typhoon-t1',
  web: 'flutter-whats-new-in-1-17',
  workflow: 'flutter-bloc-flutter-bloc-v5',
};

export async function pageArtwork(route: string) {
  if (route.startsWith('tags/')) {
    const tag = route.slice(5);
    const key = tagIllustrations[tag];
    if (key) {
      const illustration = await readIllustration(key, tag === 'news' ? 'projects' : 'blog');
      if (illustration) return illustration;
    }
    // New topics share the constellation until a subject is selected.
    route = 'tags';
  }
  if (route === 'series') return readFile('src/assets/summit/atlas.svg', 'utf8');

  const svg = await readFile(`src/assets/og/${route}.svg`, 'utf8');
  if (route !== 'about') return svg;

  // The offline renderer cannot resolve relative URLs inside a data URI.
  const portrait = await readFile('src/assets/images/profile.jpg');
  return svg.replace(
    '../images/profile.jpg',
    'data:image/jpeg;base64,' + portrait.toString('base64')
  );
}
