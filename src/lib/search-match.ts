import type { SearchExtra } from './search-contract.ts';

type Content = {
  title: string;
  description?: string | undefined;
  tags?: readonly string[] | undefined;
  extra?: SearchExtra | undefined;
};

type Word = { text: string; original: string; start: number };

// Preserve offsets into the original title and keep technical terms like C++ and C#.
function words(value: string): Word[] {
  return Array.from(value.matchAll(/[\p{L}\p{M}\p{N}]+[+#]*/gu), match => ({
    text: match[0].toLowerCase(),
    original: match[0],
    start: match.index,
  }));
}

// One insertion, deletion, substitution or adjacent swap. No edit-distance matrix.
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length < b.length) return oneEdit(b, a);
  let i = 0;
  while (i < b.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i + 1) === b.slice(i);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

function matchTerm(term: string, tokens: Word[]) {
  let score = 0;
  let positions: number[] = [];
  const fuzzy = /^[a-z]{4,}$/.test(term);
  const short = /^[a-z]{1,2}$/.test(term);
  for (const { text, original, start } of tokens) {
    const offset = text.indexOf(term);
    // Keep AI in OpenAI, but exclude incidental hits in words like "training".
    if (offset > 0 && short && !/[A-Z]/.test(original.charAt(offset))) continue;
    if (offset >= 0) {
      const quality = text === term ? 10 : offset === 0 ? 8 : 6;
      if (quality <= score) continue;
      score = quality;
      positions = Array.from({ length: term.length }, (_, i) => start + offset + i);
      if (score === 10) break;
    } else if (score < 3 && fuzzy && text.length >= 4 && oneEdit(term, text)) {
      score = 3;
      positions = Array.from({ length: text.length }, (_, i) => start + i);
    } else if (
      !score &&
      fuzzy &&
      text.startsWith(term.slice(0, 2)) &&
      text.length <= term.length + 3
    ) {
      // Allow compact abbreviations like "fltr" within a single word.
      const offsets: number[] = [];
      let cursor = 0;
      for (const letter of term) {
        const index = text.indexOf(letter, cursor);
        if (index < 0) break;
        offsets.push(start + index);
        cursor = index + 1;
      }
      if (offsets.length === term.length) {
        score = 2;
        positions = offsets;
      }
    }
  }
  // Accept consecutive initials (NLP), without matching arbitrary scattered letters.
  if (score < 5 && /^[a-z]{3,6}$/.test(term)) {
    const index = tokens
      .map(word => word.text[0])
      .join('')
      .indexOf(term);
    if (index >= 0)
      return {
        score: 5,
        positions: tokens.slice(index, index + term.length).map(word => word.start),
      };
  }
  return { score, positions };
}

export function createSearch(query: string) {
  const tagOnly = query.trimStart().startsWith('#');
  const terms = words(query).map(word => word.text);
  const phrase = terms.join(' ');

  function scoreFields(fields: { value: string | undefined; weight: number; title?: boolean }[]) {
    if (!terms.length) return null;
    const best = terms.map(() => 0);
    const highlights = new Set<number>();
    let bonus = 0;
    for (const field of fields) {
      if (!field.value) continue;
      const tokens = words(field.value);
      const normalized = tokens.map(word => word.text).join(' ');
      if (normalized === phrase) {
        bonus = Math.max(bonus, (field.title ? 5 : 2) * field.weight);
      } else if (terms.length > 1 && (' ' + normalized + ' ').includes(' ' + phrase + ' ')) {
        bonus = Math.max(bonus, field.weight);
      }
      terms.forEach((term, i) => {
        const match = matchTerm(term, tokens);
        best[i] = Math.max(best[i] ?? 0, match.score * field.weight);
        if (field.title) for (const position of match.positions) highlights.add(position);
      });
    }
    if (!best.every(Boolean)) return null;
    return {
      score: best.reduce((sum, value) => sum + value, 0) / best.length + bonus,
      titlePositions: highlights.size ? [...highlights].sort((a, b) => a - b) : undefined,
    };
  }

  function matchTag(tag: string) {
    return scoreFields([{ value: tag, weight: 1 }]);
  }

  function match(content: Content) {
    const tags = content.tags ?? [];
    // A hashtag must match a single tag, even for multi-word topics.
    if (tagOnly) {
      let best = null;
      for (const tag of tags) {
        const result = matchTag(tag);
        if (result && (!best || result.score > best.score)) best = result;
      }
      return best;
    }
    return scoreFields([
      { value: content.title, weight: 1.6, title: true },
      { value: content.description, weight: 1 },
      ...tags.map(value => ({ value, weight: 1.3 })),
      ...Object.values(content.extra ?? {}).map(value => ({
        value: String(value ?? ''),
        weight: 1,
      })),
    ]);
  }
  return { match, matchTag };
}
