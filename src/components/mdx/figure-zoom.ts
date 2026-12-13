type Point = { x: number; y: number };

function midpoint(a: Point, b: Point) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Coordinates are relative to the center of the fitted image.
export function bindFigureZoom(stage: HTMLElement, dismiss: () => void) {
  const image = stage.querySelector('img');
  const dialog = stage.parentElement;
  if (!image || !dialog) return;
  const controller = new AbortController();
  const { signal } = controller;
  const pointers = new Map<number, Point>();
  const center = { x: 0, y: 0 };
  let scale = 1;
  let offset = center;
  let backdropPress: Point | undefined;

  function point(event: MouseEvent) {
    const rect = stage.getBoundingClientRect();
    return {
      x: event.clientX - rect.left - rect.width / 2,
      y: event.clientY - rect.top - rect.height / 2,
    };
  }

  const move = (factor: number, from = center, to = from) => {
    const next = Math.min(8, Math.max(1, scale * factor));
    const ratio = next / scale;
    // Keep the same image point under the pointer or pinch midpoint, without exposing empty edges.
    const limitX = Math.max(0, (image.offsetWidth * next - stage.clientWidth) / 2);
    const limitY = Math.max(0, (image.offsetHeight * next - stage.clientHeight) / 2);
    offset = {
      x: Math.max(-limitX, Math.min(limitX, to.x + (offset.x - from.x) * ratio)),
      y: Math.max(-limitY, Math.min(limitY, to.y + (offset.y - from.y) * ratio)),
    };
    // A gesture takes control immediately, even during the opening transition.
    if (next !== scale) image.toggleAttribute('data-zoomed', next > 1);
    scale = next;
    image.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`;
    image.style.cursor = scale > 1 ? 'grab' : 'default';
  };

  stage.addEventListener(
    'wheel',
    event => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      move(Math.exp(-event.deltaY * unit * (event.ctrlKey ? 0.01 : 0.002)), point(event));
    },
    { passive: false, signal }
  );

  stage.addEventListener(
    'pointerdown',
    event => {
      if (event.button !== 0 || pointers.size >= 2) return;
      const start = point(event);
      backdropPress = !pointers.size && event.target === stage ? start : undefined;
      pointers.set(event.pointerId, start);
      stage.setPointerCapture(event.pointerId);
    },
    { signal }
  );

  stage.addEventListener(
    'pointermove',
    event => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const current = point(event);
      pointers.set(event.pointerId, current);
      if (backdropPress && distance(backdropPress, current) > 5) backdropPress = undefined;
      const other = [...pointers.values()].find(p => p !== current);
      if (other) {
        const before = distance(previous, other);
        if (before > 0)
          move(
            distance(current, other) / before,
            midpoint(previous, other),
            midpoint(current, other)
          );
      } else if (scale > 1) {
        move(1, previous, current);
      }
    },
    { signal }
  );

  stage.addEventListener(
    'lostpointercapture',
    event => {
      pointers.delete(event.pointerId);
    },
    { signal }
  );
  stage.addEventListener(
    'click',
    event => {
      if (backdropPress && distance(backdropPress, point(event)) <= 5) dismiss();
      backdropPress = undefined;
    },
    { signal }
  );

  dialog.addEventListener(
    'keydown',
    event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      switch (event.key) {
        case '+':
        case '=':
          move(1.25);
          break;
        case '-':
          move(0.8);
          break;
        case '0':
          move(0);
          break;
        case 'ArrowLeft':
          move(1, center, { x: 48, y: 0 });
          break;
        case 'ArrowRight':
          move(1, center, { x: -48, y: 0 });
          break;
        case 'ArrowUp':
          move(1, center, { x: 0, y: 48 });
          break;
        case 'ArrowDown':
          move(1, center, { x: 0, y: -48 });
          break;
        default:
          return;
      }
      event.preventDefault();
      event.stopPropagation();
    },
    { signal }
  );

  const observer = new ResizeObserver(() => {
    move(1);
  });
  observer.observe(stage);
  return () => {
    controller.abort();
    observer.disconnect();
  };
}
