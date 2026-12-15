type Point = { x: number; y: number; t: number };
export type Reaction = 'confused' | 'tired';

export function createGestureDetector() {
  const path: Point[] = [];
  return (point: Point): Reaction | undefined => {
    const previous = path.at(-1);
    if (previous && point.t - previous.t < 24) return;
    if (previous && point.t - previous.t > 260) path.length = 0;
    path.push(point);
    // Keep at most two seconds of samples, independent of mouse polling rate.
    while (path[0] && point.t - path[0].t > 2000) path.shift();
    const first = path[0];
    if (!first) return;
    const elapsed = point.t - first.t;
    if (elapsed < 1350) return;

    // Measure turns around the gesture's own center, even for off-center circles.
    const xs = path.map(p => p.x);
    const ys = path.map(p => p.y);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    const cx = Math.min(...xs) + width / 2;
    const cy = Math.min(...ys) + height / 2;
    let turn = 0,
      travel = 0,
      distance = 0,
      fast = 0;
    let a = first;
    for (const b of path) {
      if (a === b) continue;
      const dt = b.t - a.t;
      const step = Math.hypot(b.x - a.x, b.y - a.y);
      distance += step;
      if (step / dt > 0.32) fast += dt;
      const ax = a.x - cx,
        ay = a.y - cy,
        bx = b.x - cx,
        by = b.y - cy;
      a = b;
      if (Math.min(Math.hypot(ax, ay), Math.hypot(bx, by)) < 5) continue;
      const angle = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
      turn += angle;
      travel += Math.abs(angle);
    }
    // Consistent turns take priority over speed. Ignore narrow zigzags.
    const shorter = Math.min(width, height);
    const circular =
      shorter > 22 && shorter > 0.35 * Math.max(width, height) && Math.abs(turn) > 0.72 * travel;
    if (circular && Math.abs(turn) > 2.65 * Math.PI) return 'confused';
    if (circular && Math.abs(turn) > 1.6 * Math.PI) return;
    if (elapsed >= 1550 && fast > 0.58 * elapsed && distance / elapsed > 0.43) return 'tired';
    return undefined;
  };
}
