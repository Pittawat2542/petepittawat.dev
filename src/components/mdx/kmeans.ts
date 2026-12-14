// Fixed data and seeds keep the walkthrough reproducible across languages.
type Point = [number, number];
const points: Point[] = [
  [40, 90],
  [62, 46],
  [104, 116],
  [124, 62],
  [138, 94],
  [112, 144],
  [58, 140],
  [188, 150],
  [226, 142],
  [252, 208],
  [272, 162],
  [292, 222],
  [210, 236],
  [156, 220],
  [324, 94],
  [364, 46],
  [404, 86],
  [428, 54],
  [446, 132],
  [372, 154],
  [404, 166],
];

function distanceSquared([x, y]: Point, [cx, cy]: Point) {
  return (x - cx) ** 2 + (y - cy) ** 2;
}

function assign(centers: Point[], previous: number[] = []) {
  let error = 0;
  const groups = points.map(point => {
    const distances = centers.map(center => distanceSquared(point, center));
    const nearest = Math.min(...distances);
    error += nearest;
    return distances.indexOf(nearest);
  });
  const clusters = centers.map((center, i) => ({
    center,
    members: points.filter((_, j) => groups[j] === i),
  }));
  const changed = groups.filter((group, i) => group !== previous[i]).length;
  return { clusters, groups, changed, error: Math.round(error) };
}

function walkthrough() {
  let frame = assign([
    [60, 20],
    [96, 190],
    [250, 72],
  ]);
  const frames = [frame];
  while (frame.changed) {
    const means = frame.clusters.map(({ members, center }): Point => {
      if (!members.length) return center;
      return [
        members.reduce((sum, [x]) => sum + x, 0) / members.length,
        members.reduce((sum, [, y]) => sum + y, 0) / members.length,
      ];
    });
    frame = assign(means, frame.groups);
    frames.push(frame);
  }
  return frames;
}

export const iterations = walkthrough();
