import type { InferGetStaticPropsType } from 'astro';
import type { Language } from '@/content/blog/the-common-language-of-knowledge/diagram';

export function getStaticPaths() {
  const diagrams = import.meta.glob<(lang: Language) => string>(
    '/src/content/blog/the-common-language-of-knowledge/*.svg.ts',
    { eager: true, import: 'default' }
  );

  return Object.entries(diagrams).flatMap(([path, render]) => {
    const name = path.split('/').pop()!.replace('.svg.ts', '');
    return (['en', 'th'] as const).map(lang => ({
      params: { lang, name },
      props: { svg: render(lang) },
    }));
  });
}

export function GET({ props }: { props: InferGetStaticPropsType<typeof getStaticPaths> }) {
  return new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
