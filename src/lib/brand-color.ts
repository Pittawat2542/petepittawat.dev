/** Manifest and tile metadata cannot resolve CSS custom properties. */
export function readBrandColor(css: string) {
  const declarations = [
    ...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--pittawat-blue\s*:\s*([^;}]*)/g),
  ];
  const value = declarations[0]?.[1]?.trim();
  if (declarations.length !== 1 || !value || !/^#[\da-f]{6}$/i.test(value)) {
    throw Error('Expected one six-digit --pittawat-blue in brand.css');
  }
  return value;
}
