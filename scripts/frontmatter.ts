import { parse, parseDocument, Scalar } from 'yaml';
export function splitFrontmatter(mdx: string) {
  const match = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match?.[1]) throw Error('Expected an MDX file with YAML frontmatter.');
  return { frontmatter: match[1], body: match[2] ?? '' };
}
export function readArticle(mdx: string) {
  const { frontmatter, body } = splitFrontmatter(mdx);
  const data: unknown = parse(frontmatter);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Expected a mapping');
  return { data: data as Record<string, unknown>, body };
}
export function readFrontmatterScalar(frontmatter: string, key: string) {
  const value = parse(frontmatter)?.[key];
  return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
}
export function setFrontmatterScalar(frontmatter: string, key: string, value: string) {
  const doc = parseDocument(frontmatter);
  if (doc.errors.length) throw doc.errors[0];
  if (doc.get(key) === value) return frontmatter;
  const node = new Scalar(value);
  node.type = Scalar.QUOTE_SINGLE;
  doc.set(key, node);
  return doc.toString({ lineWidth: 0 }).trimEnd();
}
