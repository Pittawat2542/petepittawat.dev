import type { InferGetStaticPropsType } from 'astro';
import { memory } from '@/content/blog/memory-partitioning/figures';
import { flutter } from '@/content/blog/flutter-key/figures';
import { transformer } from '@/content/blog/ai-collaborator/transformer';
import { LOCALES, type Locale } from '@/lib/locale';

const commonLanguageDiagrams = Object.fromEntries(
  Object.entries(
    import.meta.glob<(lang: Locale) => string>(
      '../../../../content/blog/the-common-language-of-knowledge/*.svg.ts',
      { eager: true, import: 'default' }
    )
  ).map(([path, render]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg.ts'.length), render])
);

export function getStaticPaths() {
  const articles: Record<string, Record<string, (lang: Locale) => string>> = {
    'memory-partitioning': memory,
    'flutter-key': flutter,
    'ai-collaborator': { transformer },
    'the-common-language-of-knowledge': commonLanguageDiagrams,
  };
  return Object.entries(articles).flatMap(([article, figures]) =>
    Object.entries(figures).flatMap(([name, render]) =>
      LOCALES.map(lang => ({
        params: { article, lang, name },
        props: { svg: render(lang) },
      }))
    )
  );
}

export function GET({ props }: { props: InferGetStaticPropsType<typeof getStaticPaths> }) {
  return new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
