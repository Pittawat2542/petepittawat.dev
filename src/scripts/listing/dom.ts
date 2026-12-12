export function requiredElement<T extends Element = HTMLElement>(
  parent: ParentNode,
  selector: string
): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`Missing listing element: ${selector}`);
  return element;
}
export function requiredData(node: HTMLElement, key: string): string {
  const value = node.dataset[key];
  if (value === undefined) throw new Error(`Missing listing metadata: ${key}`);
  return value;
}
