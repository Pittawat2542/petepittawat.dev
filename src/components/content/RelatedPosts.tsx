import { BlogCard } from '@/components/ui/cards/BlogCard';
import '@/styles/components/related-posts.css';
import type { BlogPost } from '@/types';
import type { SuggestedReadingResult } from '@/lib/blog-recommendations';

interface RelatedPostsProps {
  readonly suggestions: SuggestedReadingResult<BlogPost>;
}

export function RelatedPosts({ suggestions }: RelatedPostsProps) {
  const { mode, posts } = suggestions;
  if (!posts.length) return null;

  const series = mode === 'series-led';
  return (
    <section className="article-related-section reveal">
      <div className="article-related-header">
        <h2 className="article-related-title">
          {series ? 'Continue the series' : 'Suggested reading'}
        </h2>
      </div>
      <ul className="article-related-list">
        {posts.map((post, index) => (
          <BlogCard key={post.id} post={post} nextInSeries={series && index === 0} />
        ))}
      </ul>
    </section>
  );
}

export default RelatedPosts;
