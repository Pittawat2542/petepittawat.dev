/**
 * Generate JSON-LD schema for blog posts
 */

import { getBlogOgImagePath } from './blog-cover/index.ts';
import { getBlogPostPath, type BlogTranslationLocale } from './blog-translations.ts';
import { SITE_CONFIG } from './constants.ts';
import { profiles as siteProfiles } from '../data/site/profiles.ts';

export function getAuthorProfiles(twitterHandle?: string) {
  const profiles = siteProfiles.map<string>(link => link.href);
  const handle = twitterHandle?.trim().replace(/^@/, '');
  if (handle) profiles.push(`https://twitter.com/${handle}`);
  return profiles;
}

interface BlogPostSchemaParams {
  title: string;
  excerpt: string;
  pubDate: Date;
  wordCount?: number | undefined;
  canonicalUrl: string;
  imageUrl: string;
  authorUrl: string;
  authorSameAs: string[];
  siteUrl: string;
  seriesSlug?: string | undefined;
  seriesTitle?: string | undefined;
  seriesOrder?: number | undefined;
}

export function generateBlogPostSchema({
  title,
  excerpt,
  pubDate,
  wordCount,
  canonicalUrl,
  imageUrl,
  authorUrl,
  authorSameAs,
  siteUrl,
  seriesSlug,
  seriesTitle,
  seriesOrder,
}: BlogPostSchemaParams) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: excerpt,
    datePublished: pubDate.toISOString?.() ?? String(pubDate),
    mainEntityOfPage: canonicalUrl,
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.author,
      url: authorUrl,
      sameAs: authorSameAs,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.title,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: new URL('/favicon.svg', siteUrl).href,
      },
    },
    image: imageUrl,
    url: canonicalUrl,
    ...(typeof wordCount === 'number' && wordCount > 0 ? { wordCount } : {}),
    ...(seriesSlug && seriesTitle
      ? {
          isPartOf: {
            '@type': 'BlogSeries',
            name: seriesTitle,
            url: new URL('/series/', siteUrl).href,
          },
          position: seriesOrder ?? undefined,
        }
      : {}),
  };
}

export function computeBlogPostMetadata({
  routeSlug,
  lang = 'en',
  ogImagePath,
  site,
  twitterHandle,
}: {
  routeSlug?: string | undefined;
  lang?: BlogTranslationLocale | undefined;
  ogImagePath?: string | undefined;
  site?: URL | undefined;
  twitterHandle?: string | undefined;
}) {
  const authorUrl = site ? new URL('/about/', site).href : '/about/';
  const blogPostPath = routeSlug ? getBlogPostPath({ data: { slug: routeSlug, lang } }) : '/';
  const canonicalUrl = routeSlug ? (site ? new URL(blogPostPath, site).href : blogPostPath) : '/';

  const src =
    ogImagePath ?? (routeSlug ? getBlogOgImagePath({ lang, routeSlug }) : '/home-og-image.jpeg');
  const imageUrl = site ? new URL(src, site).href : src;

  return { canonicalUrl, imageUrl, authorUrl, authorSameAs: getAuthorProfiles(twitterHandle) };
}
