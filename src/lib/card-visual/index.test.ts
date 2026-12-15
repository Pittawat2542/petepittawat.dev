import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CARD_VISUAL_RENDER_VERSION,
  blogCardSpec,
  createCardVisualHash,
  getCardVisualManifestKey,
  getCardVisualPath,
  isCardVisualStale,
  resolveCardVisualSpec,
  renderCardVisualSvg,
} from './index.ts';

test('resolves stable public image paths for each supported collection', () => {
  assert.equal(
    getCardVisualPath({
      collection: 'projects',
      slug: '2026-typhoon-si-med-thinking-4b',
    }),
    '/visual/cards/projects/2026-typhoon-si-med-thinking-4b.webp'
  );
  assert.equal(
    getCardVisualPath({
      collection: 'publications',
      slug: '2025-benching-structured-output-benchmark-for-llms',
    }),
    '/visual/cards/publications/2025-benching-structured-output-benchmark-for-llms.webp'
  );
  assert.equal(
    getCardVisualPath({
      collection: 'talks',
      slug: '2025-02-15-agentic-ai-context-engineering',
    }),
    '/visual/cards/talks/2025-02-15-agentic-ai-context-engineering.webp'
  );
});

test('resolves deterministic specs for the same item input', () => {
  const input = {
    collection: 'projects' as const,
    id: '2026-typhoon-si-med-thinking-4b',
    title: 'Typhoon-Si Med-Thinking 4B',
    tags: ['Large Language Models', 'Reasoning', 'Medical', 'Open Source'],
    type: 'research',
    year: 2026,
  };

  assert.deepEqual(resolveCardVisualSpec(input), resolveCardVisualSpec(input));
});

test('maps collection and content metadata to known themes with default fallback', () => {
  assert.equal(
    resolveCardVisualSpec({
      collection: 'projects',
      id: '2025-typhoon-t1-open-thai-reasoning-model',
      title: 'Typhoon T1: Open Thai Reasoning Model',
      tags: ['Reasoning'],
      type: 'research',
      year: 2025,
    }).theme.id,
    'ai'
  );

  assert.equal(
    resolveCardVisualSpec({
      collection: 'talks',
      id: '2024-01-01-unmapped-talk',
      title: 'Unmapped Talk',
      tags: ['Unmapped Tag'],
      type: 'conference',
      date: '2024-01-01',
    }).theme.id,
    'talk'
  );

  assert.equal(
    resolveCardVisualSpec({
      collection: 'projects',
      id: '2024-unmapped-project',
      title: 'Unmapped Project',
      tags: ['Unmapped Tag'],
      type: 'other',
      year: 2024,
    }).theme.id,
    'project'
  );
});

test('hashes include render version and visual inputs for stale detection', () => {
  const spec = resolveCardVisualSpec({
    collection: 'publications',
    id: '2025-benching-structured-output-benchmark-for-llms',
    title: 'BenchING: Structured Output Benchmark for LLMs',
    tags: ['LLM Evaluation', 'Prompt Engineering', 'PCG', 'Benchmark'],
    type: 'journal',
    year: 2025,
  });

  const hash = createCardVisualHash(spec);

  assert.equal(hash.length, 40);
  assert.equal(hash, createCardVisualHash(spec));
  assert.notEqual(hash, createCardVisualHash({ ...spec, renderVersion: 'changed-version' }));
  assert.equal(CARD_VISUAL_RENDER_VERSION, spec.renderVersion);
});

test('detects stale or missing manifest entries', () => {
  const spec = resolveCardVisualSpec({
    collection: 'talks',
    id: '2025-02-15-agentic-ai-context-engineering',
    title: 'Agentic AI and Context Engineering',
    tags: ['AI', 'Agents'],
    type: 'talk',
    date: '2025-02-15',
  });
  const key = getCardVisualManifestKey(spec);
  const hash = createCardVisualHash(spec);

  assert.equal(isCardVisualStale(spec, {}, false), true);
  assert.equal(
    isCardVisualStale(spec, { [key]: { hash, generatedAt: '2026-05-08T00:00:00.000Z' } }, true),
    false
  );
  assert.equal(
    isCardVisualStale(
      spec,
      { [key]: { hash: 'different-hash', generatedAt: '2026-05-08T00:00:00.000Z' } },
      true
    ),
    true
  );
  assert.equal(
    isCardVisualStale(
      spec,
      {
        [`${key}:light`]: {
          hash: 'asset-hash',
          inputHash: 'input-hash',
          generatedAt: '2026-05-08T00:00:00.000Z',
        },
      },
      true,
      { key: `${key}:light`, hash: 'asset-hash', inputHash: 'input-hash', mode: 'light' }
    ),
    false
  );
  assert.equal(
    isCardVisualStale(
      spec,
      {
        [`${key}:light`]: {
          hash: 'asset-hash',
          inputHash: 'old-input-hash',
          generatedAt: '2026-05-08T00:00:00.000Z',
        },
      },
      true,
      { key: `${key}:light`, hash: 'asset-hash', inputHash: 'input-hash', mode: 'light' }
    ),
    true
  );
  assert.equal(
    isCardVisualStale(spec, { [key]: { hash, generatedAt: '2026-05-08T00:00:00.000Z' } }, false),
    true
  );
});

test('each collection has a distinct motif and 16 fixed compositions', () => {
  const names = new Set<string>();
  const layouts = new Set<string>();
  const motifs = {
    projects: /<circle cx=/,
    publications: /<ellipse rx=/,
    talks: /<path d="M-660 0Q/,
  };
  for (const collection of ['projects', 'publications', 'talks'] as const) {
    const spec = resolveCardVisualSpec({ collection, id: 'example', title: 'Example' });
    for (let index = 0; index < 16; index++) {
      const seed = index * 2 ** 24;
      const svg = renderCardVisualSvg({ ...spec, seed });
      const variant = renderCardVisualSvg({ ...spec, seed: seed + 0x010101 });
      assert.equal(svg, renderCardVisualSvg({ ...spec, seed }));
      assert.doesNotMatch(svg, /<text|<image|NaN|undefined/);
      assert.match(svg, motifs[collection]);
      const name = svg.match(/data-template="([^"]+)"/)?.[1];
      assert.ok(name);
      names.add(name);
      assert.notEqual(svg, variant);
      assert.equal(geometry(svg), geometry(variant));
      const daylight = renderCardVisualSvg({ ...spec, seed }, 'light');
      assert.notEqual(daylight, svg);
      assert.equal(geometry(daylight), geometry(svg));
      layouts.add(geometry(svg));
    }
  }
  assert.equal(names.size, 48);
  assert.equal(layouts.size, 48);
});

function geometry(svg: string) {
  return svg
    .replace(/#[a-f0-9]{6}/g, '#color')
    .replace(/patternTransform="[^"]+"/g, '')
    .replace(/opacity="[^"]+"/g, '')
    .replace(/data-template="[^"]+"/g, '');
}

test('blog families each provide eight fixed layouts shared by light and dark covers', () => {
  const templates = new Set<string>();
  for (const [key, first] of [
    ['agentic-workflows', 'Synapse'],
    ['clustering', 'Tangent'],
    ['flutter-dark-mode', 'Block'],
    ['reasoning-model-landscape', 'Focus'],
    ['wisdom', 'Garden'],
    ['3x3-the-life-changing-concepts', 'Ascent'],
  ] as const) {
    const card = blogCardSpec(key);
    assert.equal(card.imagePath, `/visual/cards/blog/${key}.webp`);
    for (let index = 0; index < 8; index++) {
      const spec = { ...card, seed: index * 2 ** 24 };
      const svg = renderCardVisualSvg(spec);
      const name = svg.match(/data-template="([^"]+)"/)?.[1];
      assert.ok(name);
      if (!index) assert.equal(name, first);
      templates.add(name);
      assert.equal(geometry(svg), geometry(renderCardVisualSvg(spec, 'light')));
    }
  }
  assert.equal(templates.size, 48);
});
