const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const variant = document.body.id;
const query = new window.URLSearchParams(window.location.search);
const lang = query.get('lang') === 'th' ? 'th' : 'en';
let dark = query.get('theme') === 'dark';
const t = (a, b) => (lang === 'th' ? b : a);
const variants = ['Orbit', 'Focus', 'Panorama'];
const page = (name, locale = lang) =>
  name.toLowerCase() + '.html?lang=' + locale + '&theme=' + (dark ? 'dark' : 'light');
function chrome() {
  const c = window.articleComponents[lang];
  root.className = dark ? 'dark' : 'light';
  $('#themeSlot').innerHTML = dark ? c.dark : c.light;
  $('#theme').onclick = () => {
    dark = !dark;
    chrome();
    $('#theme').focus({ preventScroll: true });
  };
  $('.variants').innerHTML = variants
    .map(
      name =>
        `<a href="${page(name)}" ${name.toLowerCase() === variant ? 'aria-current="page"' : ''}>${name}</a>`
    )
    .join('');
  document
    .querySelectorAll('.card-art source')
    .forEach(source => (source.media = dark ? 'not all' : 'all'));
}
function introduction(c, post) {
  const [title, subtitle] = post.title.split(': ');
  const [calendar, clock, user] = c.icons;
  const meta = `<div class="meta"><span>${user}Pittawat Taveekitworachai</span><span>${calendar}${c.date}</span><span>${clock}${t('9 min read', 'อ่าน 15 นาที')}</span></div>`;
  const tags = `<div class="tags">${c.tags}</div>`;
  const headline = `<h1>${title}<span>${subtitle}</span></h1>`;
  const art = '<img class="book" src="atlas.svg" alt="">';
  const bar = `<div class="bar">${c.back}${c.language}</div>`;
  switch (variant) {
    case 'orbit':
      return (
        bar +
        `<div class="hero"><div>${tags}${headline}<p class="lead">${t('What happens when a physicist and a linguist can ask the same question in the same language?', 'จะเกิดอะไรขึ้นเมื่อนักฟิสิกส์และนักภาษาศาสตร์ตั้งคำถามเดียวกันได้ด้วยภาษาเดียวกัน')}</p>${meta}</div>${art}</div>${c.tldr}`
      );
    case 'focus':
      return bar + `<div class="hero"><div class="row">${art}${tags}</div>${headline}${meta}</div>`;
    case 'panorama':
      return (
        bar +
        `<div class="hero">${c.cover}<div class="caption">${tags}${headline}${meta}</div></div>${c.summary}`
      );
  }
}
function suggestions(c) {
  const reasons = [
    t('AI and human identity', 'AI กับตัวตนของมนุษย์'),
    t('Working alongside AI', 'การทำงานร่วมกับ AI'),
    t('How models reason · OpenTyphoon (EN)', 'การให้เหตุผลของโมเดล · OpenTyphoon (EN)'),
  ];
  return `<section id="next"><div class="heading">${c.icons[3]}<h2>${t('Suggested reading', 'บทความแนะนำ')}</h2>${c.more}</div><ul class="cards">${c.cards.map((card, i) => card.replace('<a ', `<span class="reason">${reasons[i]}</span><a `)).join('')}</ul></section>`;
}
function render() {
  root.lang = lang;
  const c = window.articleComponents[lang],
    data = window.articleSample[lang];
  const doc = new window.DOMParser().parseFromString(data.body, 'text/html');
  const names = [
    t('Introduction', 'บทนำ'),
    ...Array.from(doc.querySelectorAll('h2'), h => h.textContent),
  ];
  const toc = t('Contents', 'สารบัญ');
  const links = sticky =>
    names
      .map((name, i) =>
        !sticky && !i
          ? ''
          : `<li><a class="toc-link" href="#part-${i}" data-index="${i}"><b>${String(i).padStart(2, '0')}</b>${name}</a></li>`
      )
      .join('');
  const contents = sticky =>
    `<details class="toc-card"><summary class="toc-summary">${c.icons[4]}<span class="toc-summary__label">${toc}</span>${sticky ? '<span id="current"></span>' : c.badge}${c.icons[5]}</summary><ul class="toc-list">${links(sticky)}${sticky ? `<li><a class="toc-link" href="#next">${c.icons[3]}${t('Suggested reading', 'บทความแนะนำ')}</a></li>` : ''}</ul></details>`;
  const articleHtml = data.body
    .split(/<h2[^>]*>.*?<\/h2>/)
    .map(
      (html, i) =>
        `<section id="part-${i}" tabindex="-1">${i ? `<h2>${names[i]}</h2>` : ''}${html}</section>`
    )
    .join('');
  $('#top').innerHTML =
    `<header><nav class="wrap"><a class="logo" href="https://petepittawat.dev/" aria-label="Pete Pittawat"><img src="../brand/pete-mark.svg" width="56" alt=""><b>Pete Pittawat</b></a><div class="variants" aria-label="Design preview"></div><div id="themeSlot"></div></nav></header>
<main class="wrap"><div class="opening">${introduction(c, data.posts[0])}</div>
<nav class="outline" aria-label="${toc}">${contents(false)}</nav>
<div class="reading"><nav class="reader" aria-label="${toc}">${contents(true)}${c.tools}<div class="meter"></div></nav>
<article class="article-body prose">${articleHtml}</article></div>
${suggestions(c)}<footer>© 2026 Pete Pittawat <a href="#top">${t('Back to top', 'กลับด้านบน')} ↑</a></footer></main>`;
  chrome();
  document.querySelectorAll('[data-lang]').forEach(
    button =>
      (button.onclick = () => {
        if (button.dataset.lang !== lang) window.location.href = page(variant, button.dataset.lang);
      })
  );
  const sections = Array.from(document.querySelectorAll('article section'));
  const reader = $('.reader'),
    menu = $('.reader details'),
    outline = $('.outline'),
    article = $('article');
  let last = -1;
  function update() {
    const rect = article.getBoundingClientRect();
    const pinned = outline.getBoundingClientRect().bottom <= 65 && rect.bottom > 120;
    reader.classList.toggle('pinned', pinned);
    if (!pinned) menu.open = false;
    $('.meter').style.transform =
      'scaleX(' + Math.max(0, Math.min(1, (window.innerHeight - rect.top) / rect.height)) + ')';
    const index = Math.max(
      0,
      sections.findLastIndex(s => s.getBoundingClientRect().top <= 158)
    );
    if (index === last) return;
    last = index;
    $('#current').textContent = names[index];
    document
      .querySelectorAll('[data-index]')
      .forEach(a =>
        a.setAttribute('aria-current', Number(a.dataset.index) === index ? 'location' : 'false')
      );
  }
  $('#size').onclick = () => {
    const block = [...article.querySelectorAll('p,h2,figure,li')].find(
      n => n.getBoundingClientRect().bottom > 135
    );
    const before = block?.getBoundingClientRect().top;
    $('#size').setAttribute('aria-pressed', article.classList.toggle('large'));
    if (block) window.scrollBy(0, block.getBoundingClientRect().top - before);
    update();
  };
  window.onscroll = update;
  window.onresize = update;
  document.onclick = e => {
    if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  };
  document.onkeydown = e => {
    if (e.key === 'Escape') {
      const open = $('.reader details[open]') || $('.outline details[open]');
      if (open) {
        open.open = false;
        open.querySelector('summary').focus();
      }
    }
  };
  menu.addEventListener('focusout', e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  outline.querySelector('details').ontoggle = update;
  document.fonts.ready.then(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    update();
  });
}
render();
