import { URL } from 'node:url';
import type { APIContext } from 'astro';
import { getContainerRenderer as mdxRenderer } from '@astrojs/mdx/container-renderer';
import { getContainerRenderer as reactRenderer } from '@astrojs/react/container-renderer';
import rss from '@astrojs/rss';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { render } from 'astro:content';
import { getBlogPosts } from '@/lib/content';
import { SITE_CONFIG } from '@/lib/constants';
import { externalFeedHtml, feedArticleHtml } from '@/lib/feed-html';
import {
  getBlogPostDestination,
  getPreferredBlogPosts,
  groupBlogPostsByTranslation,
} from '@/lib/blog-translations';

export async function GET(context: APIContext) {
  const site = context.site ?? new URL(SITE_CONFIG.url);
  const renderers = await loadRenderers([mdxRenderer(), reactRenderer()]);
  const container = await AstroContainer.create({ renderers });
  const posts = getPreferredBlogPosts(groupBlogPostsByTranslation(await getBlogPosts()), 'en').sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  const items = await Promise.all(
    posts.map(async post => {
      let title = post.data.title;
      let description = post.data.excerpt;

      // Add series information to title and description if applicable
      if (post.data.seriesSlug && post.data.seriesTitle && post.data.seriesOrder) {
        title = `${post.data.seriesTitle} (Part ${post.data.seriesOrder}): ${title}`;
        description = `Part ${post.data.seriesOrder} of the "${post.data.seriesTitle}" series. ${description}`;
      }

      const categories = [...(post.data.tags || [])];
      // Add series as a category if it exists
      if (post.data.seriesSlug) {
        categories.push(`series:${post.data.seriesSlug}`);
      }

      const url = new URL(getBlogPostDestination(post), site);
      let content: string;
      if (post.data.externalUrl) {
        content = externalFeedHtml(description, url);
      } else {
        const { Content } = await render(post);
        const html = await container.renderToString(Content, {
          request: new globalThis.Request(url),
        });
        content = feedArticleHtml(html, url);
      }
      return {
        title,
        description,
        pubDate: post.data.pubDate,
        link: url.href,
        categories,
        content,
      };
    })
  );
  return rss({
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    site,
    items,
    customData: '<language>en</language>',
  });
}
