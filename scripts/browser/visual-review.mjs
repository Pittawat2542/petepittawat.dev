import pixelmatch from 'pixelmatch';

// Reviewed token migration only. Never infer approval from the candidate or a branch name.
const before = new Set([
  'ae46fb86eb636463c6c7e47453f5e92a08865d5f',
  'e6e0e24d8281d3d1f2fe33867a1260c4252ad801', // Same site, fixed library type checking.
]);
export function reviewedCommit(base) {
  return before.has(base) ? 'd3e353d39ff03a51efa223037b0bc22422447202' : undefined;
}

const scenes = {};
function record(reason, ...keys) {
  for (const key of keys) {
    if (Object.hasOwn(scenes, key)) throw Error('Duplicate review: ' + key);
    scenes[key] = reason;
  }
}
record(
  'Hero and section leading, work insets, activity corners and spacing',
  '_-390-dark-full',
  '_-1440-light-full',
  '_th_-390-dark-full',
  '_th_-1440-light-full'
);
record('About heading and proof point leading', '_about_-390-dark-full', '_about_-1440-light-full');
record(
  'Hero text leading, link spacing and portrait alignment',
  ...[699, 700, 701, 759, 760, 761, 768, 1024].map(width => '_-' + width + '-dark-page')
);
record(
  'Archive heading, field and card leading, desktop topic inset',
  '_blog_-390-dark-page',
  '_blog_-1440-light-page',
  '_blog_-1024-light-hover'
);
record('Search result and metadata leading', '_blog_-1440-dark-search');
record(
  'Article title and subtitle leading, including Thai tone mark clearance',
  '_blog_the-common-language-of-knowledge_-390-dark-page',
  '_blog_the-common-language-of-knowledge_-1440-light-page',
  '_th_blog_the-common-language-of-knowledge_-390-dark-page',
  '_th_blog_the-common-language-of-knowledge_-1440-light-page',
  '_th_blog_the-common-language-of-knowledge_-390-light-focus'
);
record(
  'Archive and card leading, topic inset and resource gaps',
  '_projects_-390-dark-page',
  '_projects_-1440-light-page',
  '_projects_-768-dark-focus',
  '_projects__year_2025-1440-dark-page',
  '_talks_-390-dark-page',
  '_talks_-1440-light-page'
);
record('Archive spacing, menu shadow and check mark radius', '_projects_-1440-dark-choice');
record(
  'Archive leading, resource gaps and author highlight radius',
  '_publications_-390-dark-page',
  '_publications_-1440-light-page'
);
record(
  'Directory heading leading',
  '_tags_-390-dark-page',
  '_tags_-1440-light-page',
  '_series_-390-dark-page',
  '_series_-1440-light-page'
);
record(
  'Error heading and link description leading',
  '_404.html-390-dark-page',
  '_404.html-1440-light-page'
);
export const reviewedScenes = Object.freeze(scenes);

// The earlier spacing review stays pinned independently of this single color change.
export const warningScene = '_blog_-1024-light-error';
const warningBases = new Set([
  ...before,
  '357e975df3d439b4cbe28ff724c613756f15b093',
  'b932d5f391f0f6e8456a75e6fc29419b43efec36',
]);
export function warningCommit(base) {
  return warningBases.has(base) ? 'ca721f9c3d8afa9e8a0026914d3e12b707d7ad10' : undefined;
}

export function referenceFor(key, base, reviewed, warning) {
  if (warning && warning !== warningCommit(base))
    throw Error('Unrecognized warning review revision');
  if (reviewed && reviewed !== reviewedCommit(base))
    throw Error('Unrecognized visual review revisions');
  if (warning && key === warningScene) return 'warning';
  if (!reviewed) return 'base';
  return Object.hasOwn(reviewedScenes, key) ? 'reviewed' : 'base';
}

export function comparePixels(a, b) {
  const { width, height } = a.info;
  if (width !== b.info.width || height !== b.info.height) return { count: 'dimensions' };
  const diff = Buffer.alloc(a.data.length);
  const count = pixelmatch(a.data, b.data, diff, width, height, { threshold: 0.08 });
  return { count, diff };
}
