const $ = s => document.querySelector(s),
  root = document.documentElement,
  I = window.articleIcons;
const mode = document.body.className,
  summit = mode === 'summit',
  essay = mode === 'essay',
  chapters = mode === 'chapters';
const params = new window.URLSearchParams(window.location.search);
let th = params.get('lang') === 'th',
  dark = params.get('theme') === 'dark',
  part = 0,
  large = false;
const t = (en, thai) => (th ? thai : en);
const home = 'https://petepittawat.dev';
const num = n => String(n).padStart(2, '0');
const cover = post => `../../src/content/blog/${post.slug}/cover.png`;
const label = () => t('Contents', 'สารบัญ');
const heading = (icon, title, end = '') =>
  `<div class="heading">${icon}<h2>${title}</h2><span></span>${end}</div>`;
function header() {
  return `<header><nav class="wrap"><a href="${home}" aria-label="Pete Pittawat"><img src="../brand/pete-mark.svg" width="58" alt=""> <b>Pete Pittawat</b></a><div class="picker" aria-label="Design preview">${['Summit', 'Essay', 'Chapters'].map(name => `<a href="${name.toLowerCase()}.html?lang=${th ? 'th' : 'en'}&theme=${dark ? 'dark' : 'light'}" ${mode === name.toLowerCase() ? 'aria-current="page"' : ''}>${name}</a>`).join('')}</div><button id="theme" aria-label="Toggle theme">${dark ? I.Sun : I.Moon}</button></nav></header>`;
}
function intro(post) {
  const [title, sub] = post.title.split(': ');
  const summary = t(
    'What happens when a physicist and a linguist can ask the same question in the same language?',
    'จะเกิดอะไรขึ้นเมื่อนักฟิสิกส์และนักภาษาศาสตร์ตั้งคำถามเดียวกันได้ด้วยภาษาเดียวกัน'
  );
  const language = `<div class="language">${I.Languages}<div class="switch"><button lang="en" aria-pressed="${!th}" data-lang="en">EN</button><button lang="th" aria-pressed="${th}" data-lang="th">ไทย</button></div></div>`;
  const tags = `<div class="tags"><a href="${home}/tags/ai/">AI</a><a href="${home}/tags/philosophy/">Philosophy</a></div>`;
  const meta = `<div class="meta">Pete Pittawat <i>·</i> ${t('May 3, 2026', '3 พ.ค. 2569')} <i>·</i> ${I.Clock3} ${t('9 min read', 'อ่าน 15 นาที')}</div>`;
  const back = `<a href="${home}/blog/">${I.ArrowLeft}${t('All posts', 'บทความทั้งหมด')}</a>`;
  const bar = `<div class="bar">${back}${language}</div>`;
  const titleBlock = `<h1>${title}<span>${sub}</span></h1>`;
  if (summit)
    return (
      bar +
      `<div class="hero"><div>${tags}${titleBlock}<p>${summary}</p>${meta}</div><img src="atlas.svg" alt=""></div>`
    );
  if (essay) return bar + `<div class="mast">${tags}${titleBlock}${meta}</div>`;
  return (
    bar + `<div class="plate"><img src="${cover(post)}" alt="">${tags}${titleBlock}${meta}</div>`
  );
}
function recommendations(posts) {
  const [current, ...pool] = posts;
  // Editorial concepts for this small preview, aligned across translations.
  const topics = {
    'the-common-language-of-knowledge': ['knowledge', 'human', 'collaboration', 'reasoning'],
    'the-silicon-mind': ['human', 'identity'],
    'ai-collaborator': ['collaboration', 'agents'],
    'reasoning-model-landscape': ['reasoning', 'models'],
    'typhoon-t1': ['reasoning', 'models', 'thai'],
    'agentic-workflows': ['agents', 'practice'],
  };
  const concepts = p => topics[p.slug];
  const match = p => concepts(p).find(k => concepts(current).includes(k));
  const why = {
    human: t('AI and human identity', 'AI กับตัวตนของมนุษย์'),
    collaboration: t('Working alongside AI', 'การทำงานร่วมกับ AI'),
    reasoning: t('How models reason', 'การให้เหตุผลของโมเดล'),
  };
  const score = p =>
    p.tags
      .filter(k => current.tags.includes(k))
      .reduce((sum, k) => sum + 1 / pool.filter(q => q.tags.includes(k)).length, 0) +
    Number(!!match(p)) +
    (p.url.startsWith(home) ? 0.5 : 0);
  const ranked = pool.filter(match).sort((a, b) => score(b) - score(a));
  const unique = ranked.filter((p, i) => ranked.findIndex(q => match(q) === match(p)) === i);
  const picks = essay
    ? unique.slice(0, 1)
    : chapters
      ? [
          unique.find(p => match(p) === 'collaboration'),
          unique.find(p => match(p) === 'reasoning'),
        ].filter(Boolean)
      : unique.slice(0, 3);
  const title = essay
    ? t('One more essay', 'อ่านอีกหนึ่งบทความ')
    : chapters
      ? t('Choose your next path', 'เลือกเรื่องที่จะอ่านต่อ')
      : t('Suggested reading', 'บทความแนะนำ');
  return `<section id="next">${heading(I.BookOpen, title, `<a href="${home}/blog/">${t('All posts', 'ทั้งหมด')}${I.ArrowRight}</a>`)}<div class="picks">${picks.map(p => `<a href="${p.url}">${essay ? '' : `<img loading="lazy" src="${cover(p)}" alt="">`}<div><small>${why[match(p)]}${p.url.startsWith(home) ? '' : ' · OpenTyphoon (EN)'}</small><h3>${p.title}</h3>${essay ? `<p>${t('If AI can translate between disciplines, can it also imitate the person asking the question?', 'ถ้า AI แปลความรู้ข้ามศาสตร์ได้ แล้วมันจะเลียนแบบคนที่ตั้งคำถามได้ไหม')}</p>` : ''}</div>${p.url.startsWith(home) ? I.ArrowRight : I.ArrowUpRight}</a>`).join('')}</div></section>`;
}
function render() {
  root.lang = th ? 'th' : 'en';
  root.classList.toggle('dark', dark);
  const { body, posts } = window.articleSample[root.lang];
  const doc = new window.DOMParser().parseFromString(body, 'text/html');
  const names = [
    t('Introduction', 'บทนำ'),
    ...Array.from(doc.querySelectorAll('h2'), h => h.textContent),
  ];
  const chunks = body.split(/<h2[^>]*>.*?<\/h2>/);
  const links = (start = 0) =>
    names
      .map((name, i) =>
        i < start ? '' : `<a href="#part-${i}" data-index="${i}"><b>${num(i)}</b>${name}</a>`
      )
      .join('');
  const index = `<section class="index">${heading(chapters ? I.Orbit : I.List, label())}<div class="links">${links(chapters ? 0 : 1)}</div></section>`;
  const menu = `<details><summary>${I.List}<span id="current"></span>${I.ChevronDown}</summary><div class="links">${links()}<a href="#next">${I.BookOpen}${t('Read next', 'อ่านต่อ')}</a></div></details>`;
  const tools = `<div class="tools"><button id="size" aria-label="Larger text" aria-pressed="${large}">Aa</button><a href="#top" aria-label="Back to top">${I.ArrowUp}</a></div>`;
  const reader = `<div class="reader"><div class="inner">${menu}${tools}</div><div class="meter"></div></div>`;
  const article = chunks
    .map(
      (chunk, i) =>
        `<section id="part-${i}" tabindex="-1">${i || chapters ? `<h2>${chapters ? `<small>${num(i)} / ${num(names.length - 1)}</small>` : ''}${names[i]}</h2>` : ''}${chunk}</section>`
    )
    .join('');
  $('#page').innerHTML =
    header() +
    `<main class="wrap"><div class="opening">${intro(posts[0])}${essay ? `<details class="outline"><summary>${I.List}${label()} · 6 ${I.ChevronDown}</summary><div class="links">${links(1)}</div></details>` : index}</div><div class="reading">${reader}<article>${article}</article><div id="steps"></div></div>${recommendations(posts)}<footer>© 2026 Pete Pittawat<a href="#top">${t('Back to top', 'กลับด้านบน')}${I.ArrowUp}</a></footer></main>`;
  const sections = [...document.querySelectorAll('article section')];
  function display() {
    sections.forEach((s, i) => (s.hidden = chapters && part !== i));
    if (chapters)
      $('#steps').innerHTML =
        `${part ? `<a href="#part-${part - 1}">${I.ArrowLeft}${t('Previous', 'ก่อนหน้า')}</a>` : ''}${part < names.length - 1 ? `<a href="#part-${part + 1}">${names[part + 1]}${I.ArrowRight}</a>` : `<a href="#next">${t('Read next', 'อ่านต่อ')}${I.ArrowRight}</a>`}`;
  }
  function jump() {
    const n = Number(window.location.hash.match(/^#part-(\d+)$/)?.[1]);
    if (sections[n]) {
      part = n;
      display();
      sections[n].focus({ preventScroll: true });
      sections[n].scrollIntoView();
    } else if (window.location.hash === '#next') $('#next').scrollIntoView();
    else window.scrollTo(0, 0);
    update();
  }
  function update() {
    const rect = $('article').getBoundingClientRect();
    if (!chapters)
      part = Math.max(
        0,
        sections.findLastIndex(s => s.getBoundingClientRect().top <= 155)
      );
    const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / rect.height));
    $('.meter').style.transform = 'scaleX(' + progress + ')';
    $('#current').textContent = num(part) + ' · ' + names[part];
    $('.reader').classList.toggle('active', rect.top <= (essay ? 78 : 148) && rect.bottom > 90);
    document
      .querySelectorAll('[data-index]')
      .forEach(a =>
        a.setAttribute('aria-current', Number(a.dataset.index) === part ? 'location' : 'false')
      );
  }
  $('#theme').onclick = () => {
    dark = !dark;
    root.classList.toggle('dark', dark);
    $('#theme').innerHTML = dark ? I.Sun : I.Moon;
    document
      .querySelectorAll('.picker a')
      .forEach(a => (a.href = a.href.replace(/theme=\w+/, 'theme=' + (dark ? 'dark' : 'light'))));
  };
  $('#size').onclick = () => {
    const anchor = [...document.querySelectorAll('article p,article figure,article h2')].find(
      el => el.getBoundingClientRect().bottom > 130
    );
    const before = anchor?.getBoundingClientRect().top;
    large = !large;
    root.classList.toggle('large', large);
    $('#size').setAttribute('aria-pressed', large);
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
    update();
  };
  document.querySelectorAll('[data-lang]').forEach(
    btn =>
      (btn.onclick = () => {
        if (th === (btn.dataset.lang === 'th')) return;
        th = !th;
        part = 0;
        window.history.replaceState(
          null,
          '',
          window.location.pathname +
            '?lang=' +
            btn.dataset.lang +
            '&theme=' +
            (dark ? 'dark' : 'light')
        );
        render();
        jump();
      })
  );
  window.onhashchange = jump;
  window.onscroll = update;
  window.onresize = update;
  document.onclick = e => {
    const a = e.target.closest('a');
    if (!e.target.closest('.reader details') || a) $('.reader details').open = false;
    if (a?.hash && a.hash === window.location.hash && a.pathname === window.location.pathname) {
      e.preventDefault();
      jump();
    }
  };
  document.onkeydown = e => {
    if (e.key === 'Escape') {
      const d = $('details[open]');
      if (d) {
        d.open = false;
        d.querySelector('summary').focus();
      }
    }
  };
  display();
  update();
}
render();
document.fonts.ready.then(() => window.onhashchange());
