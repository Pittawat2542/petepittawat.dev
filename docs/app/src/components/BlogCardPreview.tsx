import { Picker } from './PreviewControls';
import { useState } from 'react';
import { BlogCard } from '@/components/ui/cards/BlogCard';
import { tagHues } from '@/components/ui/core/Tag';
import type { blogSamples } from './blogSamples';
import './blog-card-preview.css';

const presentations = { Standard: 'standard', Featured: 'featured', Compact: 'compact' } as const;
type Variant = keyof typeof presentations;
const variants = Object.keys(presentations) as Variant[];
const labels = ['Top cover', 'Featured cover', 'Text only'];

export function BlogCardPreview({ dark, sample }: { dark: boolean; sample: string }) {
  const [variant, setVariant] = useState<Variant>('Standard');
  const [cover, setCover] = useState('Image');
  const [language, setLanguage] = useState('English');
  const thai = language === 'ไทย';
  const [tag, setTag] = useState('AI');
  const [series, setSeries] = useState(false);
  const [external, setExternal] = useState(false);
  const [state, setState] = useState('Rest');
  const states = ['Rest', 'Hover', 'Focus'];
  const [articles] = useState<ReturnType<typeof blogSamples>>(() => JSON.parse(sample));
  const lang: 'th' | 'en' = thai ? 'th' : 'en';
  const article = articles.find(
    post => post.data.lang === lang && Boolean(post.data.externalUrl) === external
  );
  if (!article) throw new Error('Missing blog card sample for ' + lang);
  const { title, translationId, pubDate } = article.data;
  const post = {
    ...article,
    data: { ...article.data, lang, pubDate: new Date(pubDate), tags: [tag] },
  };

  function card(layout: Variant, previewState?: string) {
    return (
      <ul
        className="blog-index__featured"
        data-layout={layout}
        data-fallback={cover === 'Fallback'}
        ref={list => {
          // The library theme is independent of the public site.
          const link = list?.querySelector('a');
          if (!link) return;
          const source = link.querySelector('source');
          if (source) source.media = dark ? 'not all' : 'all';
          if (previewState) link.dataset.state = previewState;
        }}
      >
        <BlogCard
          post={post}
          presentation={presentations[layout]}
          seriesInfo={
            series
              ? { isPartOfSeries: true, seriesTitle: 'AI', partNumber: 2, totalParts: 5 }
              : undefined
          }
        />
      </ul>
    );
  }

  return (
    <div id="comparison" className="stages blog-preview">
      <div className="stage current" aria-hidden="true">
        <div className="sample">
          <div className="postcard">
            <img
              className="art"
              alt=""
              src={`/assets/src/content/blog/${translationId}/cover.png`}
            />
            <div className="stack posttext">
              <small>
                AI ·{' '}
                {post.data.pubDate.toLocaleDateString(thai ? 'th-TH' : 'en-US', {
                  dateStyle: 'medium',
                  timeZone: 'UTC',
                })}{' '}
                · {thai ? 'Thai' : 'English'}
              </small>
              <strong lang={lang}>{title}</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="stage new">
        <div className="blog-settings">
          <Picker
            label="Blog card variant"
            options={variants}
            selected={variant}
            change={setVariant}
          />
          <Picker
            label="Cover"
            options={['Image', 'Fallback']}
            selected={cover}
            change={setCover}
          />
          <Picker
            label="Language"
            options={['English', 'ไทย']}
            selected={language}
            change={setLanguage}
          />
          <label>
            Tag
            <select
              value={tag}
              disabled={series}
              onChange={e => {
                setTag(e.target.value);
              }}
            >
              {Object.keys(tagHues).map(name => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={series}
              onChange={e => {
                setSeries(e.target.checked);
              }}
            />{' '}
            Series
          </label>
          <label>
            <input
              type="checkbox"
              checked={external}
              onChange={e => {
                setExternal(e.target.checked);
              }}
            />{' '}
            External
          </label>
        </div>
        <div className="sample">{card(variant)}</div>
      </div>
      <section className="extra new card-states">
        <div className="state-heading">
          <h3>Blog card variants and states</h3>
          <Picker label="Card state" options={states} selected={state} change={setState} />
        </div>
        <div className="blog-options">
          {variants.map((name, index) => (
            <div key={name} role="group" aria-label={name}>
              <h4>
                {name} <span> · {labels[index]}</span>
              </h4>
              <div className="sample">{card(name, state)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
