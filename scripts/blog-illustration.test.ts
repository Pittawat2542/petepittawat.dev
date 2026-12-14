import assert from 'node:assert/strict';
import test from 'node:test';
import { blogCardSpec, renderCardVisualSvg } from '../src/lib/card-visual/index.ts';
import { blogDecoration, projectDecoration } from './blog-decoration.ts';
import { cardVariants } from './asset-manifest.ts';
import { socialArtwork } from './blog-og.ts';
import { cardArtwork } from './blog-illustration.ts';
import { readIllustration } from './read-illustration.ts';

test('illustrated blog cards and social previews share one drawing per translation key', async () => {
  for (const key of [
    'the-common-language-of-knowledge',
    'agentic-workflows',
    'dogfooding',
    'the-silicon-mind',
    'ai-collaborator',
    'clustering',
    'reasoning-model-landscape',
    'typhoon-t1',
    'typhoon-sidata-plus',
    'typhoon-mcp-tutorial',
    'review-line-developer-day-2020-the-past-and-future-of-machine-learning-research',
    '3x3-the-life-changing-concepts',
    'review-digimon-adventure-last-evolution',
    'review-harari-books',
    'review-inferno',
    'wisdom',
    'basic-principles-to-write-good-code',
    'casting-vs-coercing',
    'jit-compiler-vs-aot-compiler',
    'memory-partitioning',
    'parameter-vs-argument',
    'print-debugging',
    'dart-cascade-notation',
    'dart-exception-vs-error',
    'dart-extension-methods',
    'dart-sound-null-safety',
    'dart-write-better-code-with-analysis-option-file',
    'how-to-split-large-csv-file-pandas',
    'html-wbr',
    'js-event-bubbling-capture',
    'python-flask-wtform',
    'flutter-dark-mode',
    'flutter-flexible-vs-expanded',
    'flutter-inkwell',
    'flutter-interactiveviewer',
    'flutter-key',
    'flutter-pull-to-refresh-list-view',
    'flutter-save-scroll-position-listview',
    'flutter-semantics',
    'flutter-textfield-vs-textformfield',
    'flutter-app-sizing-tool',
    'flutter-buildcontext-deep-dive',
    'flutter-built_value-deserializing-failed-due-to-bad-state-no-element',
    'flutter-built_value-deserializing-failed-due-to-interal-linked-hashed-map',
    'flutter-built_value-unknown-type-on-deserialization-need-either-specifiedtype-or-discriminator-field',
    'flutter-const-vs-final',
    'flutter-extract-as-a-widget-vs-extract-as-a-method',
    'flutter-hot-reload-vs-hot-restart-vs-full-restart',
    'flutter-package-vs-plugin',
    'flutter-runzoneguarded',
    'flutter-bloc-flutter-bloc-v5',
    'flutter-bloc-flutter-bloc-v6',
    'flutter-engage-2021-prediction',
    'flutter-ios14',
    'flutter-triage-label',
    'flutter-version-number',
    'flutter-whats-new-in-1-17',
    'flutter-whats-new-in-1-20',
    'future-of-flutter-may-2021',
    'pub-dev-new-version-jul-2020',
  ]) {
    const art = await readIllustration(key);
    assert.ok(art);
    assert.match(art, /viewBox="0 0 800 560"/);
    assert.doesNotMatch(art, /<(text|image|script)\b/);
    const spec = blogCardSpec(key);
    const light = await cardArtwork(spec, 'light');
    const dark = await cardArtwork(spec, 'dark');
    assert.notEqual(light, dark);
    assert.ok(light.includes(art));
    assert.ok(dark.includes(art));
    const en = socialArtwork(
      { title: 'Knowledge', lang: 'en', pubDate: '2025-10-18', tags: ['AI'] },
      Buffer.from(art),
      true
    );
    const th = socialArtwork(
      { title: 'ความรู้', lang: 'th', pubDate: '2025-10-18', tags: ['AI'] },
      Buffer.from(art),
      true
    );
    assert.equal(en.src, 'data:image/svg+xml;base64,' + Buffer.from(art).toString('base64'));
    assert.equal(en.src, th.src);
    assert.notEqual(en.title, th.title);
  }
});

test('missing illustrations preserve the existing generated card in both themes', async () => {
  const spec = blogCardSpec('unillustrated-test-post');
  for (const mode of ['light', 'dark'] as const) {
    assert.equal(await cardArtwork(spec, mode), renderCardVisualSvg(spec, mode));
  }
});

test('card decoration varies by story and tags while keeping geometry across themes', async () => {
  const tags = ['AI', 'Agents', 'Workflow'];
  const marks = blogDecoration('agentic-workflows', tags, false);
  assert.equal(
    marks,
    blogDecoration('agentic-workflows', ['workflow', 'AI', 'agents', 'ai'], false)
  );
  assert.notEqual(marks, blogDecoration('other', tags, false));
  assert.notEqual(marks, blogDecoration('agentic-workflows', ['AI', 'Philosophy'], false));
  const geometry = (svg: string) => svg.match(/transform="[^"]+"/g);
  assert.deepEqual(geometry(marks), geometry(blogDecoration('agentic-workflows', tags, true)));
  const cards = (await cardVariants()).filter(({ spec }) => spec.slug === 'agentic-workflows');
  assert.equal(cards.length, 2);
  for (const card of cards) {
    const svg = await cardArtwork(card.spec, card.mode, card.tags);
    assert.ok(svg.includes(blogDecoration(card.spec.title, tags, card.mode === 'light')));
  }
});

test('each unique tag contributes its own glow and motif color in both themes', () => {
  const topics = ['Flutter', 'Dart', 'News'];
  for (const light of [false, true]) {
    const draw = (tags: string[]) => blogDecoration('release', tags, light);
    const mixed = draw([...topics, ' dart ']);
    assert.equal(mixed.match(/<radialGradient id="tag-glow-/g)?.length, topics.length);
    const colors = topics.map(tag => {
      const single = draw([tag]);
      const glow = single.match(/stop-color="(#[\da-f]{6})"/)?.[1];
      const mark = single.match(/ color="(#[\da-f]{6})"/)?.[1];
      assert.ok(glow && mark);
      assert.ok(mixed.includes(`stop-color="${glow}"`));
      assert.ok(mixed.includes(` color="${mark}"`));
      return glow;
    });
    assert.equal(new Set(colors).size, topics.length);
    assert.doesNotMatch(draw([]), /tag-glow|undefined|NaN/);
  }
});

test('project cards share one standalone miniature across themes', async () => {
  const projects = (await cardVariants()).filter(card => card.spec.collection === 'projects');
  assert.ok(projects.length);
  for (const { spec, mode } of projects) {
    const art = await readIllustration(spec.slug, 'projects');
    assert.ok(art, spec.slug);
    assert.match(art, /viewBox="0 0 800 560"/);
    assert.doesNotMatch(art, /<(text|image|script)\b/);
    const svg = await cardArtwork(spec, mode);
    assert.ok(svg.includes(art));
    assert.match(svg, /id="project-grid"/);
  }
});

test('project types select motifs and tags tint a stable layout in both themes', () => {
  const draw = (type: string, tags: string[], light = false) =>
    projectDecoration('sample', type, tags, light);
  const tags = ['AI', 'Medical'];
  const dark = draw('research', tags);
  const light = draw('research', tags, true);
  assert.equal(dark, draw('Research', ['medical', 'AI', 'ai', 'research']));
  assert.equal(dark.match(/id="tag-glow-/g)?.length, 3);
  assert.notEqual(dark, draw('research', ['AI']));
  assert.notEqual(dark, light);
  const geometry = (svg: string) => svg.match(/<g transform="translate[^"]+"/g);
  assert.equal(geometry(dark)?.length, 4);
  assert.deepEqual(geometry(dark), geometry(light));
  const shapes = (svg: string) =>
    svg.match(/stroke="currentColor" opacity="[^"]+">(.+?)<\/g>/g)?.sort();
  assert.notDeepEqual(shapes(dark), shapes(draw('open source', tags)));
});

test('voxel talk covers use the same drawing in both themes and fall back when absent', async () => {
  const talks = (await cardVariants()).filter(card => card.spec.collection === 'talks');
  assert.ok(talks.length);
  const drawings = new Set<string>();
  for (const slug of new Set(talks.map(card => card.spec.slug))) {
    const pair = talks.filter(card => card.spec.slug === slug);
    assert.equal(pair.length, 2, slug);
    const art = await readIllustration(slug, 'talks');
    assert.ok(art, slug);
    assert.ok(!drawings.has(art), slug);
    drawings.add(art);
    assert.match(art, /id="browline"/, slug);
    assert.match(art, /viewBox="0 0 800 560"/);
    assert.doesNotMatch(art, /<(text|image|script)\b/);
    const covers = await Promise.all(pair.map(({ spec, mode }) => cardArtwork(spec, mode)));
    assert.notEqual(covers[0], covers[1]);
    for (const svg of covers) {
      assert.ok(svg.includes(art));
      assert.match(svg, /id="tag-glow-0"/);
    }
  }
  for (const mode of ['light', 'dark'] as const) {
    const spec = { ...talks[0]!.spec, slug: 'unillustrated-test-talk' };
    assert.equal(await cardArtwork(spec, mode), renderCardVisualSvg(spec, mode));
  }
});

test('publication islands share a drawing across themes and preserve the orbital fallback', async () => {
  const publications = (await cardVariants()).filter(
    card => card.spec.collection === 'publications'
  );
  assert.ok(publications.length);
  const drawings = new Set<string>();
  for (const slug of new Set(publications.map(card => card.spec.slug))) {
    const pair = publications.filter(card => card.spec.slug === slug);
    assert.equal(pair.length, 2, slug);
    const art = await readIllustration(slug, 'publications');
    assert.ok(art, slug);
    assert.ok(!drawings.has(art), slug);
    drawings.add(art);
    assert.match(art, /viewBox="0 0 800 560"/);
    assert.doesNotMatch(art, /<(text|image|script)\b/);
    const covers = await Promise.all(pair.map(({ spec, mode }) => cardArtwork(spec, mode)));
    assert.notEqual(covers[0], covers[1]);
    for (const svg of covers) {
      assert.ok(svg.includes(art));
      assert.match(svg, /id="tag-glow-0"/);
    }
  }
  const spec = { ...publications[0]!.spec, slug: 'unillustrated-test-paper' };
  for (const mode of ['light', 'dark'] as const) {
    assert.equal(await cardArtwork(spec, mode), renderCardVisualSvg(spec, mode));
  }
});
