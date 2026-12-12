import sanitizeHtml from 'sanitize-html';

export function feedArticleHtml(html: string, url: URL) {
  const absolutize: sanitizeHtml.Transformer = (tagName, attribs) => {
    const key = tagName === 'img' ? 'src' : 'href';
    const value = attribs[key];
    if (value) attribs[key] = new URL(value, url).href;
    return { tagName, attribs };
  };
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'mrow'],
    allowedAttributes: {
      a: ['href', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      span: ['aria-hidden'],
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    transformTags: {
      a: absolutize,
      img: absolutize,
      // KaTeX emits three copies. Keep its TeX annotation without the visual layers.
      annotation: 'code',
    },
    exclusiveFilter({ tag, attribs }) {
      if (tag === 'mrow' || attribs['aria-hidden'] === 'true') return true;
      return tag === 'span' ? 'excludeTag' : false;
    },
  });
}

export function externalFeedHtml(excerpt: string, url: URL) {
  const text = excerpt.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const href = url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  return feedArticleHtml(
    `<p>${text}</p><p><a href="${href}">Read the original article</a></p>`,
    url
  );
}
