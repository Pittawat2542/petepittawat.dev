import type { InferGetStaticPropsType } from 'astro';
import { memory } from '@/content/blog/memory-partitioning/figures';
import { flutter } from '@/content/blog/flutter-key/figures';
import { transformer } from '@/content/blog/ai-collaborator/transformer';

export function getStaticPaths() {
  const articles = {
    'memory-partitioning': memory,
    'flutter-key': flutter,
    'ai-collaborator': { transformer },
  };
  return Object.entries(articles).flatMap(([article, figures]) =>
    Object.entries(figures).flatMap(([name, render]) =>
      (['en', 'th'] as const).map(lang => ({
        params: { article, lang, name },
        props: { svg: render(lang) },
      }))
    )
  );
}

export function GET({ props }: { props: InferGetStaticPropsType<typeof getStaticPaths> }) {
  return new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
