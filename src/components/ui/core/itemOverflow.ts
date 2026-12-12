export function resolveVisibleItemCount(total: number, maxVisible?: number, minVisible = 1) {
  const maxCount = Math.min(total, maxVisible ?? total);
  const floorCount = Math.min(maxCount, Math.max(0, Math.min(minVisible, total)));

  return total > maxCount ? Math.max(floorCount, maxCount - 1) : maxCount;
}

/** Exiting links must leave the tab order as soon as the list collapses. */
export function setItemHidden(item: HTMLElement, hidden: boolean, animate: boolean) {
  item.toggleAttribute('data-item-motion', animate);
  item.inert = hidden;
  item.hidden = hidden;
}
