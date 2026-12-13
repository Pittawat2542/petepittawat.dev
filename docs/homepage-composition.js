/* global profiles, renderActivity, activityExamples, renderSelectedWork, renderInterests */
const posts = [
  {
    slug: 'the-common-language-of-knowledge',
    minutes: [9, 15],
    titles: [
      'The Common Language of Knowledge: When AI Becomes the Lingua Franca of Understanding',
      'The Common Language of Knowledge: เมื่อ AI กลายเป็นภาษากลางของความรู้',
    ],
    date: '2026-05-03',
  },
  {
    slug: 'the-silicon-mind',
    minutes: [6, 8],
    titles: [
      'The Silicon Mind: When AI Forces Us to Question Who We Are',
      'The Silicon Mind: เมื่อสมองซิลิคอนตั้งคำถามถึงตัวตนของเรา',
    ],
    date: '2026-04-11',
  },
  {
    slug: 'typhoon-sidata-plus',
    minutes: null,
    titles: [
      'Rethinking How Medical AI Reasons: Introducing the Typhoon–SiData+ Ranked-List Medical Reasoning Model',
      'ทบทวนใหม่ว่า Medical AI ควรให้เหตุผลอย่างไร: แนะนำ Typhoon–SiData+ โมเดลให้เหตุผลทางการแพทย์แบบ Ranked List',
    ],
    date: '2026-01-09',
    external: 'https://opentyphoon.ai/blog/en/typhoon-si-med-thinking',
  },
];

function renderWriting(th, dark) {
  const markup = posts.map((post, i) => {
    const title = post.titles[Number(th)];

    const href =
      post.external || 'https://petepittawat.dev/' + (th ? 'th/' : '') + 'blog/' + post.slug + '/';
    const date = new Intl.DateTimeFormat(th ? 'th-TH' : 'en-US', {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }).format(new Date(post.date));
    const minutes = post.minutes?.[Number(th)];
    const detail = post.external
      ? 'opentyphoon.ai'
      : th
        ? 'อ่าน ' + minutes + ' นาที'
        : minutes + ' min read';
    const arrow = post.external ? 'M5 19 19 5M6 5h13v13' : 'M4 12h16m-7-7 7 7-7 7';

    const compact = i > 0;
    const tag = '<span class="site-badge site-tag">AI</span>';
    const excerpt = [
      "AI is transcending the boundaries of linguistics, forging a 'common language' that unites disparate disciplines. As we enter a new era where questions matter more than answers.",
      "AI กำลังก้าวข้ามข้อจำกัดของภาษาศาสตร์ กำลังสร้าง 'ภาษากลาง' ที่รวมศาสตร์ต่าง ๆ เข้าด้วยกัน ในขณะที่เราก้าวเข้าสู่ยุคใหม่ที่คำถามสำคัญกว่าคำตอบ",
    ][Number(th)];
    const media = compact
      ? ''
      : `<div class="media-card__media"><div class="card-art"><picture class="card-cover"><img alt="" src="../public/visual/cards/blog/${post.slug}${dark ? '' : '.light'}.webp"/></picture></div><div class="media-card__badges">${tag}</div></div>`;
    const published = `<time class="blog-card__detail" datetime="${post.date}"><svg aria-hidden="true"><use href="#i-Calendar"/></svg>${date}</time>`;
    const reading = minutes
      ? `<span class="blog-card__detail"><svg aria-hidden="true"><use href="#i-Clock3"/></svg>${detail}</span>`
      : '';
    const action = post.external
      ? th
        ? 'อ่านที่เว็บไซต์ต้นทาง'
        : 'Read externally'
      : th
        ? 'อ่านบทความ'
        : 'Read article';
    return `<li><a class="card-surface media-card blog-card ${compact ? 'blog-card--compact-note' : ''}" href="${href}" aria-label="${title}">${media}
 <div class="media-card__body"><div class="blog-card__copy ${compact ? 'blog-card__compact' : ''}"><h3>${title}</h3>${compact ? tag : published + '<div class="blog-card__excerpt"><p>' + excerpt + '</p></div>'}</div></div>
 <div class="media-card__footer"><div class="blog-card__footer ${compact ? 'blog-card__compact-row' : ''}"><div class="facts">${compact ? published : ''}${reading}</div><div class="${compact ? 'blog-card__action' : ''} action"><span class="blog-card__detail"><span>${action}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${arrow}"/></svg></span></div></div></div></a></li>`;
  });
  document.querySelector('.posts').innerHTML = markup.join('');
}
const find = selector => document.querySelector(selector);
const orders = {
  a: ['work', 'interests', 'activity', 'writing'],
  b: ['interests', 'work', 'writing', 'activity'],
  c: ['activity', 'writing', 'work', 'interests'],
};
let th = false,
  dark = matchMedia('(prefers-color-scheme:dark)').matches;
const frame = find('#hero iframe');
function motion() {
  frame.contentWindow.postMessage(
    { type: 'portrait-settings', dark, pause: find('#pause').checked },
    '*'
  );
}
frame.onload = motion;
find('#pause').onchange = motion;
const hero = find('#hero');
new ResizeObserver(([entry]) => {
  const w = entry.contentRect.width;
  hero.className = w < 480 ? 'portrait' : w <= 700 ? 'rows' : 'compact';
}).observe(hero);
function compose() {
  const key = location.hash.slice(1);
  const order = Object.hasOwn(orders, key) ? key : 'b';
  for (const link of document.querySelectorAll('.review a')) {
    link.setAttribute('aria-current', String(link.hash === '#' + order));
  }
  for (const id of orders[order]) find('#contact').before(find('#' + id));
}
window.onhashchange = () => {
  if (Object.hasOwn(orders, location.hash.slice(1))) compose();
};
for (const logo of document.querySelectorAll('.logo, footer.wrap .home')) {
  logo.onclick = event => {
    event.preventDefault();
    find('.mast .logo').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
}
compose();
for (const [name, url, path] of profiles) {
  const link = document.createElement('a');
  link.href = url;
  link.title = name;
  link.setAttribute('aria-label', name);
  link.innerHTML =
    '<span class="brand"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    path +
    '"/></svg></span>';
  find('.profiles').append(link);
}
const routes = ['blog', 'projects', 'publications', 'talks', 'about'];
function render() {
  document.documentElement.lang = th ? 'th' : 'en';
  document.documentElement.className = dark ? 'dark' : 'light';
  const base = 'https://petepittawat.dev/' + (th ? 'th/' : '');
  const labels = th
    ? ['บล็อก', 'โปรเจกต์', 'งานตีพิมพ์', 'การบรรยาย', 'เกี่ยวกับผม']
    : ['Blogs', 'Projects', 'Publications', 'Talks', 'About me'];
  const set = (selector, en, thai) => (find(selector).textContent = th ? thai : en);
  set('#language', 'ไทย', 'EN');
  set('#theme', dark ? 'Light' : 'Dark', dark ? 'สว่าง' : 'มืด');
  set('#mobile', 'Menu', 'เมนู');
  find('#menu').setAttribute('aria-label', th ? 'เมนูหลัก' : 'Site');
  find('.groups').setAttribute('aria-label', th ? 'กลุ่มวิจัย' : 'Research groups');
  frame.title = th ? 'ภาพพีทและวงโคจร' : 'Orbit HD portrait of Pete';
  find('#menu').innerHTML = routes
    .map((route, i) => '<a href="' + base + route + '/">' + labels[i] + '</a>')
    .join('');
  set('#work h2 span', 'Selected work', 'ผลงานคัดสรร');
  document.querySelectorAll('.archive').forEach((a, i) => {
    a.href = base + a.dataset.path + '/';
    a.textContent = (th ? ['งานตีพิมพ์ทั้งหมด', 'โปรเจกต์ทั้งหมด'] : ['All publications', 'All projects'])[
      i
    ];
    a.append(find('#writing header a svg').cloneNode(true));
  });
  renderSelectedWork(find('#work'), { dark, thai: th, full: false });
  set('#interests h2 span', 'Research interests', 'ความสนใจด้านการวิจัย');
  find('#interests header a').href = base + 'about/';
  find('#interests header a span').textContent = labels[4];
  renderInterests(find('#interests'), Number(th), false);
  set('#activity h2 span', 'Recent activity', 'กิจกรรมล่าสุด');
  set('.prompt-label span', 'More activity', 'กิจกรรมเพิ่มเติม');
  find('.archive-card').setAttribute('aria-label', find('.prompt-label span').textContent);
  document.querySelectorAll('.destinations a').forEach((a, i) => {
    a.href = base + routes[i] + '/';
    a.querySelector('span').textContent = labels[i];
  });
  renderActivity(find('#activity'), 'essentials', th, false, activityExamples().slice(0, 3));
  set('#writing h2 span', 'Latest writing', 'บทความล่าสุด');
  set('#writing header a span', 'All posts', 'บทความทั้งหมด');
  find('#writing header a').href = base + 'blog/';
  renderWriting(th, dark);
  set('#contact h2 span', 'Get in touch', 'ติดต่อผม');
  find('.profiles').setAttribute('aria-label', th ? 'โปรไฟล์ของผม' : 'My profiles');
  set('.ring span', 'Thai Webring', 'วงแหวนเว็บไทย');
  set('.up span', 'Back to top', 'กลับขึ้นด้านบน');
  find('footer.wrap .home').setAttribute('aria-label', th ? 'หน้าแรก' : 'Home');
  find('footer.wrap nav').setAttribute('aria-label', th ? 'ท้ายหน้า' : 'Footer');
  motion();
}
find('#language').onclick = () => {
  th = !th;
  render();
};
find('#theme').onclick = () => {
  dark = !dark;
  render();
};
const mobile = find('#mobile');
const menu = find('#menu');
const narrow = matchMedia('(max-width: 920px)');
function positionMenu() {
  // Keep Tab order aligned with the visible controls on both layouts.
  const focused = document.activeElement;
  const inside = menu.contains(focused);
  mobile.setAttribute('aria-expanded', 'false');
  if (narrow.matches) mobile.after(menu);
  else find('#language').before(menu);
  if (inside) (narrow.matches ? mobile : focused).focus();
}
positionMenu();
narrow.addEventListener('change', positionMenu);
mobile.onclick = () =>
  mobile.setAttribute('aria-expanded', String(mobile.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!event.target.closest('.mast')) mobile.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.getAttribute('aria-expanded') === 'true') {
    mobile.click();
    mobile.focus();
  }
});
render();
