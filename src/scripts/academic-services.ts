export function initServiceWall(board: HTMLElement) {
  const reset = board.querySelector<HTMLButtonElement>('.upright');
  const status = board.querySelector<HTMLElement>('[role=status]');
  if (!reset || !status) return;
  let active: HTMLElement | null = null;
  const dials = [...board.querySelectorAll<HTMLElement>('figure .patch')];
  const positions = new Map<HTMLElement, number>();
  const turn = (dial: HTMLElement, angle: number) => {
    const degrees = angle % 360;
    if (Math.abs(degrees) < 0.001) positions.delete(dial);
    else positions.set(dial, degrees);
    const face = dial.querySelector<HTMLElement>('.dial');
    if (face) face.style.transform = 'perspective(460px) rotateY(' + degrees + 'deg)';
    reset.disabled = positions.size === 0;
  };
  reset.onclick = () => {
    positions.forEach((_, dial) => {
      turn(dial, 0);
    });
    status.textContent = 'All badges facing forward';
  };
  let held: {
    dial: HTMLElement;
    id: number;
    startX: number;
    initial: number;
    width: number;
  } | null = null;
  for (const dial of dials) {
    const owner = dial.parentElement;
    if (!owner) continue;

    let blockClick = false;
    dial.addEventListener(
      'click',
      event => {
        if (blockClick && event.detail) {
          event.preventDefault();
          event.stopPropagation();
          blockClick = false;
        }
      },
      true
    );
    dial.onpointerdown = event => {
      if (held || event.button !== 0 || !event.isPrimary) return;
      blockClick = false;
      if (owner.getAttribute('aria-expanded') === 'false') return;
      dial.classList.add('held');
      dial.setPointerCapture(event.pointerId);
      const box = dial.getBoundingClientRect();
      held = {
        dial,
        id: event.pointerId,
        startX: event.clientX,
        initial: positions.get(dial) ?? 0,
        width: box.width,
      };
    };
    dial.onpointermove = event => {
      if (held?.dial !== dial || event.pointerId !== held.id) return;
      const travel = event.clientX - held.startX;
      if (!blockClick && Math.abs(travel) < 5) return;
      blockClick = true;
      if (held.width <= 0) return;
      turn(dial, held.initial + (180 * travel) / held.width);
    };
    dial.onpointercancel = () => {
      if (held?.dial === dial) turn(dial, held.initial);
    };
    dial.onlostpointercapture = event => {
      if (held?.dial !== dial || event.pointerId !== held.id) return;
      dial.classList.remove('held');
      held = null;
    };
  }
  for (const owner of new Set(dials.map(d => d.parentElement))) {
    if (!owner) continue;
    owner.setAttribute('aria-describedby', 'rotation-help');
    owner.draggable = false;
    const set = [...owner.querySelectorAll<HTMLElement>('.patch')];
    let index = set.length - 1;
    owner.addEventListener('keydown', event => {
      if (event.metaKey || event.altKey || event.ctrlKey || held) return;
      const k = event.key;
      if (
        !['ArrowLeft', 'ArrowRight', 'Home'].includes(k) &&
        !(set.length > 1 && ['ArrowUp', 'ArrowDown'].includes(k))
      )
        return;
      event.preventDefault();
      if (set.length > 1) {
        open(owner);
        if (k === 'ArrowUp' || k === 'ArrowDown')
          index = (index + (k === 'ArrowUp' ? -1 : 1) + set.length) % set.length;
        set.forEach((d, i) => d.classList.toggle('chosen', i === index));
      }
      const dial = set[index];
      if (!dial) return;
      if (k === 'Home') turn(dial, 0);
      if (k === 'ArrowLeft' || k === 'ArrowRight')
        turn(
          dial,
          (positions.get(dial) ?? 0) + (k === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 1 : 15)
        );
      status.textContent =
        dial.dataset['date'] +
        ' ' +
        Math.round(((positions.get(dial) ?? 0) + 360) % 360) +
        ' degrees';
    });
    owner.addEventListener('blur', () => {
      set.forEach(d => {
        d.classList.remove('chosen');
      });
    });
  }

  // A single tray owns the space over neighboring badges, even across years.
  function fit() {
    const button = active;
    if (!button) return;
    const box = button.getBoundingClientRect(),
      bounds = board.getBoundingClientRect();
    if (!box.width) return;
    const n = button.children.length,
      step = Math.min(116, box.width + 8, (bounds.width - 24) / n);
    const width = step * n + 12,
      center = box.left + box.width / 2;
    const offset = Math.max(
      bounds.left + width / 2 + 4 - center,
      Math.min(0, bounds.right - width / 2 - 4 - center)
    );
    const patches = [...board.querySelectorAll('figure .patch')].filter(
      other => !button.contains(other)
    );
    const placements = patches.map(other => {
      const r = other.getBoundingClientRect();
      return {
        other,
        covered:
          Math.abs(r.top - box.top) < 30 &&
          Math.abs(r.left + r.width / 2 - center - offset) < (width + r.width) / 2 + 6,
      };
    });
    for (const { other, covered } of placements) {
      other.classList.toggle('covered', covered);
    }
    button.style.setProperty('--offset', offset + 'px');
    button.style.setProperty('--step', step + 'px');
    button.style.setProperty('--scale', String(Math.min(1, (step - 5) / box.width)));
    button.style.setProperty('--tray', width + 'px');
  }

  function open(button: HTMLElement) {
    if (active === button) return;
    closeTray();
    active = button;
    fit();
    button.setAttribute('aria-expanded', 'true');
  }
  function closeTray() {
    if (!active) return;
    active.setAttribute('aria-expanded', 'false');
    active = null;
    for (const patch of board.querySelectorAll('.covered,.chosen'))
      patch.classList.remove('covered', 'chosen');
  }

  let fitFrame = 0;
  const scheduleFit = () => {
    if (!fitFrame) {
      fitFrame = requestAnimationFrame(() => {
        fitFrame = 0;
        fit();
      });
    }
  };
  new ResizeObserver(scheduleFit).observe(board);
  for (const button of board.querySelectorAll<HTMLButtonElement>('.cycles')) {
    button.disabled = false;
    button.onpointerenter = event => {
      if (event.pointerType === 'mouse' && !held) open(button);
    };
    button.onpointerleave = event => {
      if (
        active === button &&
        !held &&
        event.pointerType === 'mouse' &&
        !button.matches(':focus-visible')
      )
        closeTray();
    };
    button.onfocus = () => {
      if (button.matches(':focus-visible')) open(button);
    };
    button.onblur = () => {
      if (active === button) closeTray();
    };
    button.onclick = () => {
      if (active === button) closeTray();
      else open(button);
    };
  }
  document.addEventListener('pointerdown', event => {
    if (active && event.target instanceof Node && !active.contains(event.target)) closeTray();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeTray();
  });
}
