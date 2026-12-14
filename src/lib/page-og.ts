import { createTagSlugMap } from './slug.ts';

const pageTitles = {
  about: 'About Pete',
  blog: 'Blog',
  projects: 'Projects',
  publications: 'Publications',
  talks: 'Talks',
  series: 'Blog Series',
  tags: 'Topics',
  th: 'งานวิจัยและการพัฒนาระบบ AI',
  '404': '404 · Page not found',
};

export function pageOgImagePath(pathname: string) {
  const route = pathname.replace(/^\/|\/$/g, '').replace(/^404\.html$/, '404');
  return Object.hasOwn(pageTitles, route) || /^tags\/[a-z0-9-]+$/.test(route)
    ? `/og/pages/${route}.png`
    : '/home-og-image.jpeg';
}

export function pageOgEntries(tags: string[]) {
  return [
    ...Object.entries(pageTitles),
    ...Object.entries(createTagSlugMap(tags)).map(
      ([slug, tag]) => [`tags/${slug}`, `#${tag}`] as const
    ),
  ];
}
