# Article design studies

## Round two · Summit with collapsible contents

Use the header to switch between [Orbit](orbit.html), [Focus](focus.html) and [Panorama](panorama.html). The language and theme follow you between designs. Expand Contents or scroll past it to open the section menu in the reading bar. All three use the same article body and the same three suggested posts from Summit so the opening is the main variable.

| Variant  | Opening                                                                                | Best use                                            |
| -------- | -------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Orbit    | Split illustration, serif subtitle, opening question, TL;DR and single-column contents | Illustrated essays that introduce an idea           |
| Focus    | Small illustration, aligned title and reading column                                   | Frequent visits, short posts and technical guides   |
| Panorama | Wide Cover, centered title and summary Callout                                         | Posts whose artwork and summary give useful context |

The static previews share [one layout and controller](summit-studies.js). The [snapshot script](render-components.mjs) uses React server rendering for Button, SegmentedControl, Tag, Badge, FormattedDate, BlogCard, Cover and Callout. Run `node docs/article/render-components.mjs` from the project root to refresh [the snapshots](components.js). The previews import site styles directly, including prose, figures and the contents disclosure. The sticky behavior and review header are prototype code. The recommendation choices are fixed for comparison.

For production, keep one BlogPost layout, ArticleContents and RelatedPosts. Only ArticleHero needs a presentation choice. Pass the actual article heading data and localized recommendations to the shared components. Keep the language selector in the opening.

## Round one

Open [Summit](summit.html), [Essay](essay.html) or [Chapters](chapters.html) directly in a browser with the repository dependencies installed. The three links in the header are review controls. In production the existing site navigation stays there. Try a section link, then open the current section in the reading bar and choose **Read next** to compare endings.

| Direction | Reading experience                                                                                                                 | Discovery                                                              | Tradeoff                                                                                |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Summit    | Illustrated introduction, open two-column outline, continuous Krub text. The outline becomes a section menu under the site header. | One featured article and two compact alternatives, each with a reason. | Most room for discovery. A large outline pushes the first paragraph down on phones.     |
| Essay     | Centered serif title, collapsed outline and a single column. The site header scrolls away, leaving only reading controls.          | One closely related essay with a connecting question.                  | Least interruption. The next choice needs a strong editorial connection.                |
| Chapters  | Cover and chapter directory, with previous and next links around a single section at a time. Progress measures the open chapter.   | Two routes into adjacent subjects, illustrated with covers.            | Useful for tutorials. Hiding sections makes browser find and continuous reading harder. |

## Recommended production structure

Start with Summit. Use Essay’s disclosure at all widths. Keep a continuous document for search, printing, links and assistive technology. Use Chapters only as an opt-in enhancement for long guides.

- **BlogPostPage.astro** loads the translation group, metadata and recommendations. Pass Astro’s rendered headings and Content to **BlogPost.astro**. Preserve canonical links, alternate languages and schema.
- **ArticleHero** composes the back link, **ArticleLanguage**, tags, heading, optional excerpt and metadata. Use the existing SegmentedControl with translation URLs. Show a plain availability note for a single language. Allow an illustration, supplied Cover or text alone. Keep the title as one accessible heading even when the subtitle has different styling.
- **ArticleContents** replaces ArticleRail. Render one list of H2 and nested H3 anchors from Astro heading slugs. Keep native links and a details disclosure usable without scripts. Omit the outline for fewer than two sections. Keep external summaries short with a prominent destination link and no reading bar.
- **ReadingBar** reuses that heading data, ReadingProgressBar and Button. Observe the end of the outline and the bottom of Prose. Show the bar between them, account for the navbar height with scroll margins and mark the active link with aria-current. Close on Escape and return focus to the trigger. Preserve the visible paragraph when size changes. No second language switcher.
- **Prose** keeps the existing MDX, copy controls, tables, equations and figure lightbox. Limit text to roughly 65–75 characters per line and let figures and tables use the wider page column.
- **RelatedPosts** receives ordered suggestions with a reason and destination. Extract the dotted heading from HomeSection for reuse. Compose standard and compact BlogCards using the existing presentation prop. Translate reason labels in the view.

## Recommendation rules

The preview uses five candidates, hand-assigned concepts shared by translations, inverse tag frequency and a preference for on-site reading. Each design selects from the same pool. The connecting question in Essay is written for this example. The snapshot skips two remote photos, uses local figures and requires JavaScript.

For production, keep ranking in src/lib/blog-recommendations.ts and build the index once per collection at build time.

1. Group by translation ID and exclude the current group. Prefer the requested language. Mark any fallback language and external destination explicitly.
2. Reserve the first slot for the next part in a series. Then consider an optional author-selected continuation and its localized explanation.
3. Rank remaining candidates by shared concepts and tags, weighting a tag less when it appears frequently. Use title and excerpt terms to find poorly tagged posts, with word segmentation for Thai. Require a meaningful match. Break ties by publication date and stable ID.
4. Pick distinct reasons before repeating a topic. For Chapters, offer two different goals such as understanding a concept and applying it. Return fewer choices when evidence is weak. Hide an empty section.
5. Test translation duplicates, series order, generic tags, external links, missing translations, ties and empty results. Review actual results across older tutorials and newer essays in both languages before tuning weights.
