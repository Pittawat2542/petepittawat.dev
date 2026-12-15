export function measureResources(root: HTMLElement) {
  // Watch both the available width and the links, including changes after fonts load.
  const links = new ResizeObserver(entries => {
    const rows = new Set(
      entries.map(({ target }) => target.closest('.collection-card__resources'))
    );
    const updates: Array<{ row: Element; fits: boolean }> = [];
    for (const row of rows) {
      if (!row) continue;
      const [first, second] = row.querySelectorAll('a');
      if (!first || !second) continue;
      const gap = parseFloat(window.getComputedStyle(row).columnGap) || 0;
      const fits =
        first.getBoundingClientRect().width + second.getBoundingClientRect().width + gap <=
        row.getBoundingClientRect().width;
      updates.push({ row, fits });
    }
    for (const { row, fits } of updates) {
      row.toggleAttribute('data-pair-fits', fits);
    }
  });
  for (const row of root.querySelectorAll('.collection-card__resources')) {
    if (row.childElementCount < 2) continue;
    links.observe(row);
    for (const link of row.querySelectorAll('a')) links.observe(link);
  }

  return () => {
    links.disconnect();
  };
}
