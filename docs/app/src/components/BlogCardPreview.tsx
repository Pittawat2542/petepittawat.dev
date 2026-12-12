import { useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Calendar, Clock3 } from 'lucide-react';
import { getBlogCoverCssVariables, resolveBlogCoverSpec } from '../../../../src/lib/blog-cover';
import { BlogCoverDecorations } from '../../../../src/components/ui/blog/BlogCoverDecorations';
import { Tag, tagHues } from '../../../../src/components/ui/core/Tag';
import { Badge } from '../../../../src/components/ui/core/badge';
import '../../../../src/styles/components/blog-card.css';
import './blog-card-preview.css';

const variants = ['Standard', 'Featured', 'Compact'];
const labels = ['Top cover', 'Left cover', 'Text only'];
const articles = [
  {
    slug: 'the-common-language-of-knowledge',
    title: ['The Common Language of Knowledge', 'เมื่อ AI กลายเป็นภาษากลางของความรู้'],
    excerpt: [
      'How AI helps people in different fields ask better questions and understand one another.',
      'AI ช่วยให้ผู้คนจากต่างสาขาตั้งคำถามและเข้าใจกันได้อย่างไร',
    ],
    date: ['May 3, 2026', '3 พ.ค. 2569'],
    minutes: 9,
  },
  {
    slug: 'agentic-workflows',
    title: ['Mastering Agentic Workflows', '20 หลักการเพื่อสร้างระบบ AI ที่ฉลาดขึ้น'],
    excerpt: [
      'Twenty practical ways to help AI agents choose tools, check results and recover from mistakes.',
      'วิธีช่วยให้ AI เลือกเครื่องมือ ตรวจสอบผลลัพธ์ และแก้ไขข้อผิดพลาด',
    ],
    date: ['Dec 8, 2025', '8 ธ.ค. 2568'],
    minutes: undefined,
  },
] as const;

function Picker({
  name,
  choices,
  value,
  select,
}: {
  name: string;
  choices: string[];
  value: number;
  select: (index: number) => void;
}) {
  return (
    <div className="size-picker" role="group" aria-label={name}>
      {choices.map((choice, index) => (
        <button
          type="button"
          key={choice}
          aria-pressed={index === value}
          onClick={() => {
            select(index);
          }}
        >
          {choice}
        </button>
      ))}
    </div>
  );
}

export function BlogCardPreview({ dark }: { dark: boolean }) {
  const [variant, setVariant] = useState(0);
  const [cover, setCover] = useState(0);
  const [language, setLanguage] = useState(0);
  const [tag, setTag] = useState('AI');
  const [series, setSeries] = useState(false);
  const [external, setExternal] = useState(false);
  const [state, setState] = useState(0);
  const states = ['Rest', 'Hover', 'Focus'];
  const article = articles[external ? 1 : 0];
  const title = article.title[language ? 1 : 0];
  const excerpt = article.excerpt[language ? 1 : 0];
  const lang = language ? 'th' : 'en';
  const spec = resolveBlogCoverSpec({
    title,
    excerpt,
    lang,
    routeSlug: article.slug,
    tags: [tag],
  });
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const destination = external
    ? 'https://opentyphoon.ai/blog/en/agentic-workflows-principles'
    : language
      ? '/screens/thai/'
      : '/screens/article/';
  const badge = series ? (
    <Badge>
      <BookOpen size={14} aria-hidden="true" />
      AI · 2/5
    </Badge>
  ) : (
    <Tag tag={tag} />
  );
  const readingTime = article.minutes && (
    <span className="blog-card__detail">
      <Clock3 size={15} aria-hidden="true" />
      {language ? `อ่าน ${article.minutes} นาที` : `${article.minutes} min read`}
    </span>
  );

  const action = (
    <b className="blog-card__detail">
      <span>{external ? 'Read externally' : language ? 'อ่านบทความ' : 'Read article'}</span>
      <Arrow className="blog-card__arrow" size={16} aria-hidden="true" />
    </b>
  );

  function card(index: number, previewState?: string) {
    const metadata = (
      <div className="blog-option-meta">
        <span className="blog-card__detail">
          <Calendar size={15} aria-hidden="true" />
          {article.date[language]}
        </span>
        {index === 2 && readingTime}
      </div>
    );
    return (
      <a
        className={`card-surface blog-option blog-card ${index === 1 ? 'blog-card--featured-essay' : ''}`}
        data-layout={variants[index]}
        data-state={previewState}
        href={destination}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {index !== 2 && (
          <div
            className="blog-option-cover"
            style={getBlogCoverCssVariables(spec.theme) as CSSProperties}
          >
            <div className="card-art">
              <div className="blog-cover-root">
                {cover ? (
                  <BlogCoverDecorations spec={spec} variant="card" />
                ) : (
                  <picture>
                    <source
                      media={dark ? 'not all' : 'all'}
                      srcSet={`/assets/public/visual/cards/blog/${article.slug}.light.webp`}
                    />
                    <img src={`/assets/public/visual/cards/blog/${article.slug}.webp`} alt="" />
                  </picture>
                )}
              </div>
            </div>
            <div className="media-card__badges">{badge}</div>
          </div>
        )}
        <div className={index === 2 ? 'blog-option-copy blog-card__compact' : 'blog-option-copy'}>
          {index === 2 && badge}
          <strong lang={lang}>{title}</strong>
          {index === 2 ? (
            <div className="blog-card__compact-row">
              {metadata}
              <div className="blog-card__action">{action}</div>
            </div>
          ) : (
            <>
              {metadata}
              <div className="blog-card__excerpt">
                <p lang={lang}>{excerpt}</p>
              </div>
              <div className="blog-option-end">
                {readingTime}
                {action}
              </div>
            </>
          )}
        </div>
      </a>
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
              src={`/assets/src/content/blog/${article.slug}/cover.png`}
            />
            <div className="stack posttext">
              <small>
                AI · {article.date[language]} · {language ? 'Thai' : 'English'}
              </small>
              <strong lang={lang}>{title}</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="stage new">
        <div className="blog-settings">
          <Picker name="Blog card variant" choices={variants} value={variant} select={setVariant} />
          <Picker name="Cover" choices={['Image', 'Fallback']} value={cover} select={setCover} />
          <Picker
            name="Language"
            choices={['English', 'ไทย']}
            value={language}
            select={setLanguage}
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
          <Picker name="Card state" choices={states} value={state} select={setState} />
        </div>
        <div className="blog-options">
          {variants.map((name, index) => (
            <div key={name} role="group" aria-label={name}>
              <h4>
                {name} <span> · {labels[index]}</span>
              </h4>
              <div className="sample">{card(index, states[state])}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
