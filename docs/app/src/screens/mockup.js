const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
// Each mockup represents one state of the proposal. Preview controls live outside the simulated screen.
export function mockup(id, screens, peteBrand, dark) {
  const thai = id === 'thai';
  const labels = thai
    ? ['บล็อก', 'โปรเจกต์', 'งานวิจัย', 'ผลงานตีพิมพ์', 'งานบรรยาย', 'เกี่ยวกับ']
    : ['Blog', 'Projects', 'Research', 'Publications', 'Talks', 'About'];
  const route = screens.find(s => s.id === id).path;
  const active =
    route.startsWith('/tags') || thai || id === 'series' ? 'blog' : route.split('/')[1];
  const mark = peteBrand.motionIcon('site-mark');
  const wordmark = `<b class="wordmark">${mark}petepittawat.dev</b>`;
  const navIcons = ['BookOpen', 'Boxes', 'BrainCircuit', 'GraduationCap', 'Mic', 'CircleUser'];
  const destinations = labels
    .map(
      (label, i) =>
        `<span class="${['blog', 'projects', 'research', 'publications', 'talks', 'about'][i] === active ? 'here' : ''}">${icon(navIcons[i])}${label}</span>`
    )
    .join('');
  const header = `<div class="sitebar"><div class="nav-row">${wordmark}
<div class="desktop nav-items">${destinations}</div>
<span class="query">${icon('Search')} <span class="desktop">${thai ? 'ค้นหา' : 'Search'}</span> <kbd class="desktop">⌘ K</kbd></span>
${icon(dark ? 'Sun' : 'Moon')}
<span class="mobile">${id === 'menu' ? icon('X') : icon('Menu')}</span></div>
${id === 'menu' ? '<div class="menu">' + destinations + '</div>' : ''}</div>`;
  const footer = `<div class="foot">${wordmark}<div><b>Research</b><p>Google Scholar ↗\u3000ORCID ↗</p></div><div><b>Social</b><p>GitHub ↗\u3000LinkedIn ↗\u3000Instagram ↗</p></div></div><div class="foot-meta">© 2026 Pittawat Taveekitworachai<span>Thai Webring ↗</span></div>`;
  const button = (text, ic = 'ArrowRight', style = 'primary') =>
    `<span class="action ${style}">${text}${icon(ic)}</span>`;
  const chips = (values, selected) =>
    `<div class="badges">${values
      .map(value =>
        value === selected ? `<span class="here">✓ ${value}</span>` : `<span>${value}</span>`
      )
      .join('')}</div>`;
  const block = (name, body, link = '') =>
    `<div class="block"><div class="block-title"><h3>${name}</h3>${link ? `<b>${link} <svg class="icon" aria-hidden="true"><use href="#i-ArrowRight"/></svg></b>` : ''}</div>${body}</div>`;
  const intro = (label, title, copy, art = '') =>
    `<div class="intro"><div><div class="eyebrow">${label}</div><h2>${title}</h2><p>${copy}</p></div>${art}</div>`;
  const plate = name => `<span class="plate">${icon(name)}</span>`;
  const portrait = `<div class="portrait"><span class="glow" aria-hidden="true"></span><img width="300" height="300" src="/assets/src/assets/images/profile.jpg" alt="Pittawat Taveekitworachai"><i></i><i></i><i></i></div>`;
  const artwork = path => `/assets/public/visual/cards/${path}${dark ? '' : '.light'}.webp`;
  const cover = name =>
    `<img class="cover" src="${artwork('blog/' + name)}" alt="" width="640" height="360">`;
  const image = cover('the-common-language-of-knowledge');
  const essay = 'The Common Language of Knowledge';
  const essayTitle = essay + '<br>When AI Becomes the Lingua Franca of Understanding';
  const workflow = 'Mastering Agentic Workflows';
  const project = 'Typhoon-Si Med-Thinking 4B';
  const paper =
    'Exploring Extrinsic and Intrinsic Properties for Effective Reasoning with Code Interpreter';
  const talk = 'Research Capability as the Foundation of Sovereign AI';
  const row = (label, title, detail = '', kind = 'ArrowUpRight') =>
    `<div class="work-row">${label ? `<span>${label}</span>` : ''}<div><h4>${title}</h4>${detail ? `<p>${detail}</p>` : ''}</div>${icon(kind)}</div>`;
  const articles = [
    ['May 3, 2026', essay, 'AI · Philosophy · 9 min read'],
    ['Apr 11, 2026', 'The Silicon Mind', 'When AI Forces Us to Question Who We Are'],
    ['Dec 8, 2025', workflow, 'AI · Agents · opentyphoon.ai'],
    ['Mar 5, 2025', 'The Current Landscape of Reasoning Model Development', 'AI · Reasoning'],
    ['Jan 23, 2025', 'Typhoon T1', 'Our Experiment Towards State-of-the-Art Reasoning Model'],
  ];
  const directions = [
    [
      'Activity',
      'Behavior shaping',
      'How do we steer model behavior?',
      'Prior Prompt Engineering for Reinforcement Fine-Tuning',
      'Paper · 2025',
      'OpenRLHF',
      'Project',
    ],
    [
      'ChartColumn',
      'Evaluation',
      'How do we know what works?',
      'BenchING',
      'Benchmark · 2025',
      'Themis',
      'Project',
    ],
    [
      'BrainCircuit',
      'Reasoning models',
      'How can models reason better?',
      project,
      'Project · 2026',
      paper,
      'Paper',
    ],
    [
      'Network',
      'Agentic systems',
      'How do we put models to work?',
      workflow,
      'Essay · 2025',
      'Typhoon Application Week',
      'Project',
    ],
  ];
  const focus = `<div class="focus">${directions.map(([ic, label, question]) => `<div>${plate(ic)}<div><h4>${label}</h4><p>${question}</p></div><svg class="icon" aria-hidden="true"><use href="#i-ArrowUpRight"/></svg></div>`).join('')}</div>`;
  const stats = `<div class="stats">${[
    ['BookOpen', '60', 'Blog posts'],
    ['ScrollText', '41', 'Publications'],
    ['Mic', '33', 'Talks'],
  ]
    .map(
      ([ic, count, label]) =>
        `<div>${plate(ic)}<div><strong>${count}</strong> ${label}</div><svg class="icon" aria-hidden="true"><use href="#i-ArrowUpRight"/></svg></div>`
    )
    .join('')}</div>`;
  const introHome = `<div class="landing"><div><div class="eyebrow">Research &amp; engineering</div>
<h2>Pittawat<br><em>Taveekitworachai</em></h2><p class="lead-copy">I study how language models acquire and express behavior.</p>
<p>I’m a PhD student at NTU Singapore and collaborate with AI Singapore.</p>
<div class="cluster">${button('Explore research')} ${button('About me', 'ArrowUpRight', 'secondary')}</div></div>${portrait}</div>`;
  const home =
    introHome +
    stats +
    block('Research focus', focus, 'Open research map') +
    block(
      'Latest writing',
      `<div class="feature">${image}<div><small>AI · Philosophy</small><h3>${essay}</h3><p>When AI Becomes the Lingua Franca of Understanding</p><b>Read the essay <svg class="icon" aria-hidden="true"><use href="#i-ArrowRight"/></svg></b></div></div>` +
        articles
          .slice(1, 3)
          .map(a => row(...a))
          .join(''),
      'All posts'
    );
  const research =
    intro(
      'Research map',
      'Research',
      'Making language models more reliable in practice.',
      plate('BrainCircuit')
    ) +
    focus +
    stats +
    directions
      .map(([, label, q, ref, meta, extra, type]) =>
        block(
          label,
          `<p class="lead-copy">${q}</p>` + row(meta, ref) + row(type, extra),
          'View work'
        )
      )
      .join('') +
    block('Continue reading', row(articles[0][0], essay), 'Browse the blog');
  const about =
    `<div class="landing bio"><div><div class="eyebrow">PhD student · NTU Singapore</div>
<h2>About Pete</h2><p class="lead-copy">I study how language models reason and where that reasoning breaks down.</p>
<p>I collaborate with AI Singapore and build tools to test how models behave outside the lab.</p>
<div class="cluster">${button('Google Scholar', 'ArrowUpRight')}${button('GitHub', 'ArrowUpRight', 'secondary')}</div></div>${portrait}</div>
<div class="jump">At a glance <svg class="icon" aria-hidden="true"><use href="#i-ArrowDown"/></svg> <span>Research <svg class="icon" aria-hidden="true"><use href="#i-ArrowDown"/></svg></span> <span>Current work <svg class="icon" aria-hidden="true"><use href="#i-ArrowDown"/></svg></span> <span>Milestones <svg class="icon" aria-hidden="true"><use href="#i-ArrowDown"/></svg></span></div>` +
    block(
      'At a glance',
      row(
        'Research',
        'Model behavior',
        'NTU AI Language Group · Autonomous Agents Research Group'
      ) +
        row(
          'Engineering',
          'Evaluation tools',
          'Prototypes and datasets for repeatable experiments'
        ) +
        row('Communication', 'Talks and writing', 'Experiments, results and practical lessons')
    ) +
    block('What drives my work', focus) +
    block(
      'Current work',
      row('01', 'Post-training and reasoning in open language models') +
        row('02', 'Context engineering and agentic workflows') +
        row('03', 'Medical reasoning with domain partners')
    ) +
    block(
      'Background',
      '<p class="lead-copy">I spent years building mobile apps, websites and developer tools. That experience still shapes how I test and explain new ideas.</p>'
    ) +
    block(
      'Selected milestones',
      row(
        '2022 – 2024',
        'M.Eng. · Ritsumeikan University',
        'Intelligent Computer Entertainment Lab'
      ) + row('2018 – 2022', 'B.Sc. Computer Science · KMUTT')
    );
  const language = `<span class="language"><span class="${thai ? '' : 'current'}">EN</span><span lang="th" class="${thai ? 'current' : ''}">ไทย</span></span>`;
  function archive(title, count, noun, shortcuts, fields, lead, cards) {
    const isTopic = id === 'topic' && noun === 'posts';
    const writing = noun === 'posts';
    const topics = [['All ' + noun, count], ...shortcuts];
    const rail = topics
      .map(
        ([name, total], i) =>
          `<div class="${isTopic ? (name === 'AI' ? 'here' : '') : i === 0 ? 'here' : ''}">${name}<small>${total}</small></div>`
      )
      .join('');
    return `<div class="archive-head"><h2>${isTopic ? '#AI' : title}</h2>
      <span class="mobile">${icon('SlidersHorizontal')} Filters</span>
      <div class="archive-switches">
        ${writing ? '<span class="archive-switch">' + icon('Languages') + language + '</span>' : '<span class="archive-switch archive-sort-field"><span class="archive-sort-label">Sort</span>' + icon('CalendarDays') + '<span class="language"><span class="current">Date</span><span>Title</span></span></span>'}
        <span class="archive-switch">${icon('ArrowDownWideNarrow')}<span class="language"><span class="current">Newest</span><span>Oldest</span></span></span>
      </div>
      </div>
      <div class="archive-actions">
        <span class="desktop archive-choice">${icon('SlidersHorizontal')} Hide filters</span>
        <div class="archive-choice">${icon('Search')} Search ${noun}…</div>
        <small>${isTopic ? 9 : count} ${noun}</small>
      </div>
      <div class="archive-layout">
        <aside class="topic-rail ${id === 'filters' ? 'open' : ''}"><div class="archive-choice">${icon('Search')} Search topics</div>${rail}<strong>+ All topics</strong>
        ${fields.map(field => `<b>${field}</b><div class="archive-choice">All ${field === 'Project type' ? 'types' : field.toLowerCase() + 's'} ${icon('ChevronDown')}</div>`).join('')}</aside>
        <div>${isTopic ? '<div class="result-count"><b>AI ×</b></div>' : ''}
        ${isTopic ? '' : lead}<div class="archive-grid">${cards.map(([name, description, art]) => `<div class="citation">${art || ''}<h4>${name}</h4><p>${description}</p></div>`).join('')}</div></div>
      </div>`;
  }
  const blog = archive(
    'Blog',
    60,
    'posts',
    [
      ['Flutter', 29],
      ['AI', 9],
      ['Dart', 8],
      ['Computer Science', 7],
      ['News', 5],
    ],
    ['Year'],
    `<div class="feature">${image}<div><small>AI · Philosophy</small><h3>${essay}</h3><p>When AI Becomes the Lingua Franca of Understanding</p>${button('Read essay')}</div></div>`,
    [
      [workflow, 'AI · Engineering', cover('agentic-workflows')],
      [articles[1][1], articles[1][2]],
    ]
  );
  const projectCover = name =>
    `<img class="cover" alt="" src="/visual/cards/projects/${name}${dark ? '' : '.light'}.webp">`;
  const projects = archive(
    'Projects',
    29,
    'projects',
    [
      ['Web', 8],
      ['Events', 4],
      ['PCG', 4],
      ['Education', 3],
      ['Mobile', 3],
      ['Open Source', 3],
      ['AR', 2],
    ],
    ['Year', 'Project type'],
    `<div class="feature">${projectCover('2026-typhoon-si-med-thinking-4b')}<div>
    <small>Research · 2026</small><h3>${project}</h3><p>A medical reasoning model from Typhoon and SiData+ that ranks possible diagnoses.</p>
    ${button('View details')}</div></div>`,
    [
      [
        'BenchING',
        'Structured Output Benchmark for LLMs',
        projectCover('2025-benching-structured-output-benchmark-for-llms'),
      ],
      ['OpenRLHF', 'Open source · 2025', projectCover('2025-openrlhf-contributor')],
      ['Themis', 'Evaluation platform for LLM experiments', projectCover('2025-themis')],
      ['Thoth', 'A graphical tool for labeling datasets', projectCover('2025-thoth')],
    ]
  );
  const publications =
    archive(
      'Publications',
      41,
      'papers',
      [
        ['Large Language Models', 34],
        ['Prompt Engineering', 18],
        ['LLM Evaluation', 17],
      ],
      ['Year', 'Type'],
      `<div class="citation"><small>arXiv · Preprint</small><h3>${paper}</h3><p>Patomporn Payoungkhamdee, Napat Laosaengpha, Jenta Wonglertsakul, <b>Pittawat Taveekitworachai</b> and 7 more authors</p>${button('Read paper', 'ArrowUpRight')}</div>`,
      [
        [
          'When a Kindergartener Solves Calculus',
          'Measuring capability leakage in role-prompted reasoning models',
        ],
        ['Prior Prompt Engineering for Reinforcement Fine-Tuning', 'Preprint · 2025'],
      ]
    ) +
    block(
      'Academic service',
      row('2026', 'ACM CIKM Workshop LASS', 'Reviewer') +
        row('2026', 'ACL ARR', 'Reviewer · May, August')
    );
  const talks = archive(
    'Talks',
    33,
    'talks',
    [
      ['Large Language Models', 16],
      ['Prompt Engineering', 7],
      ['Typhoon', 7],
    ],
    ['Mode', 'Venue', 'Year', 'Audience'],
    `<div class="citation"><small>June 18, 2026 · Panel</small><h3>${talk}</h3><p>Connect the Dots 2026 · Grande Centre Point Lumphini</p>${button('Event page', 'ArrowUpRight')}</div>`,
    [
      ['SIT Hackathon 2026', 'SIT, KMUTT · Judge'],
      ['Software Engineering Career in the AI-First Era', 'SIT, KMUTT · Slides'],
    ]
  );
  const topics = [
    ['Agents', 1],
    ['AI', 9],
    ['Books', 2],
    ['Computer Science', 7],
    ['Dart', 8],
    ['Data Science', 1],
    ['Flutter', 29],
    ['General', 3],
    ['HTML', 1],
    ['JavaScript', 1],
    ['MCP', 1],
    ['Medical', 1],
    ['Movie', 1],
    ['News', 5],
    ['Operating Systems', 1],
    ['Philosophy', 2],
    ['Product', 1],
    ['Python', 2],
    ['Reasoning', 3],
    ['Review', 3],
    ['Tutorial', 1],
    ['Typhoon', 2],
    ['Web', 2],
    ['Workflow', 1],
  ];
  const directory =
    intro('Field notes', 'Topics', '24 topics across 60 posts', plate('Tags')) +
    `<div class="jump">Sort by\u3000 <b>✓ Most posts</b>\u3000Name</div><div class="topics">${topics
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => `<div><b>#</b>${t}<span>${n}</span></div>`)
      .join('')}</div>`;
  const series =
    intro(
      'Field notes',
      'Blog series',
      'Multi-part guides and connected essays.',
      plate('LibraryBig')
    ) +
    `<div class="citation"><h3>No series yet</h3><p>Explore the latest essays and tutorials while the first series takes shape.</p>${button('Browse all posts')}</div>` +
    block(
      'Recent writing',
      articles
        .slice(0, 2)
        .map(a => row(...a))
        .join('')
    );
  const missing =
    `<div class="missing">${plate('Compass')}<h2>404</h2><h3>Page not found</h3><p>Try a search or return to the homepage.</p><div class="cluster">${button('Go home', 'House')}${button('Search the site', 'Search', 'secondary')}</div></div>` +
    `<div class="focus">${['Research', 'Writing', 'Projects', 'Publications'].map((s, i) => `<div>${plate(['BrainCircuit', 'BookOpen', 'CodeXml', 'ScrollText'][i])}<h4>${s}</h4><svg class="icon" aria-hidden="true"><use href="#i-ArrowRight"/></svg></div>`).join('')}</div>`;
  function article(external) {
    const heading = thai
      ? essay + '<br>เมื่อ AI กลายเป็นภาษากลางของความรู้'
      : external
        ? workflow + '<br>20 Principles to Build Smarter AI Systems'
        : essayTitle;
    const date = thai
      ? '3 พ.ค. 2569\u3000·\u3000อ่าน 15 นาที'
      : external
        ? 'Dec 8, 2025\u3000·\u3000External'
        : 'May 3, 2026\u3000·\u30009 min read';
    const summary = thai
      ? 'AI กำลังสร้างภาษากลางที่เชื่อมโยงความรู้จากศาสตร์ต่าง ๆ ในยุคที่การตั้งคำถามสำคัญกว่าคำตอบ'
      : external
        ? 'How do we build agents that use tools and work reliably across multiple steps?'
        : 'AI is connecting disciplines that use different languages to describe the same ideas. Which questions become possible when we can translate between them?';
    const opening = thai
      ? 'เมื่อเร็ว ๆ นี้ ผมได้มีโอกาสกลับมาอ่านโน้ตต่าง ๆ ในสมุดจดของตัวเองอีกครั้ง และไปเจอข้อความหนึ่งที่เขียนไว้เมื่อหลายปีก่อน โน้ตนั้นมีหัวข้อว่า Dream เขียนขึ้นเมื่อวันที่ 1 สิงหาคม 2020 ช่วงก่อนเปิดเทอมปี 3 ไม่นาน'
      : 'Recently, I found myself revisiting old notes in my journal and came across something I’d written years ago. The entry was titled <i>Dream</i>, dated August 1, 2020, just before my third year of university.';
    return (
      `<div class="article-heading"><div><small>←\u3000${thai ? 'บทความทั้งหมด' : 'All posts'}</small><h2>${heading}</h2><div class="meta">Pete\u3000·\u3000${date}</div>
  ${chips(external ? ['# AI', '# Agents', '# Workflow'] : ['# AI', '# Philosophy'])}</div>${external ? cover('agentic-workflows') : image}</div>
  <div class="reading"><div class="reader-tools">${language}<b>${external ? 'opentyphoon.ai ↗' : thai ? 'สารบัญ\u3000⌄' : 'Contents\u3000⌄'}</b></div>
  <div class="brief"><b>${thai ? 'สรุป' : 'Summary'}</b><p>${summary}</p></div>
  ${external ? button('Read on opentyphoon.ai', 'ArrowUpRight') : `<p class="prose">${opening}</p>`}</div>` +
      (external ? block('Suggested reading', row(...articles[0]) + row(...articles[1])) : '')
    );
  }
  const page = {
    home,
    research,
    about,
    blog,
    topic: blog,
    projects,
    filters: projects,
    talks,
    publications,
    topics: directory,
    series,
    missing,
    article: article(false),
    thai: article(false),
    external: article(true),
  };
  if (id in page)
    return (
      header +
      `<div class="wrap">${page[id]}${['article', 'thai', 'filters'].includes(id) ? '' : footer}</div>`
    );
  if (id === 'menu') return header;
  const overlay = (base, title, body, actions) =>
    `<div class="behind" aria-hidden="true">${header}<div class="wrap">${base}</div></div><div class="shade"><div class="sheet"><div class="sheet-top">${title}<svg class="icon" aria-hidden="true"><use href="#i-X"/></svg></div><div class="sheet-body">${body}</div><div class="sheet-foot">${actions}</div></div></div>`;
  if (id === 'project')
    return overlay(
      projects,
      'Project details',
      `<h3>${project}</h3><p>A 4B medical reasoning model from Typhoon and SiData+ that generates ranked diagnoses to capture clinical uncertainty.</p>${chips(['Language models', 'Reasoning', 'Medical', 'Open source'])}`,
      button('Paper', 'FileText', 'secondary') + button('View model', 'ArrowUpRight')
    );
  if (id === 'paper')
    return overlay(
      publications,
      'Publication',
      `<h3>${paper}</h3><small>arXiv\u3000·\u3000Preprint\u3000·\u30002026</small><p>Patomporn Payoungkhamdee, Napat Laosaengpha, Jenta Wonglertsakul, <b>Pittawat Taveekitworachai</b> and 7 more authors</p><h4>Abstract</h4><p>This study characterizes effective Code Interpreter reasoning through crucial tokens and code-specific cognitive behaviors. Stronger models exhibit more verification, backtracking and backward chaining.</p>`,
      button('Copy citation', 'Copy', 'secondary') + button('Read paper', 'ArrowUpRight')
    );
  if (id === 'talk')
    return overlay(
      talks,
      'Talk details',
      `<h3>${talk}</h3><div class="facts"><div>Date <strong>June 18, 2026</strong></div><div>Venue <strong>Grande Centre Point Lumphini</strong></div><div>Event <strong>Connect the Dots 2026</strong></div></div>${chips(['Panel', 'AI research', 'Sovereign AI'])}`,
      button('Event page', 'ArrowUpRight')
    );
  const start = id === 'search',
    noMatch = id === 'empty';
  const field = `<div class="field"><svg class="icon" aria-hidden="true"><use href="#i-Search"/></svg> ${start ? 'Search the site…' : noMatch ? 'Zürich' : 'Typhoon'}${start ? '' : icon('X')}</div>`;
  const matches = start
    ? `<h4>Recent searches</h4>${row(icon('History'), 'Typhoon', '', 'X')}<h4>Go to</h4>${row(icon('BookOpen'), 'Blog') + row(icon('Boxes'), 'Projects') + row(icon('Mic'), 'Talks')}`
    : noMatch
      ? `<div class="nothing">${plate('SearchX')}<h3>No results for “Zürich”</h3><p>Check the spelling or try another keyword.</p>${button('Clear search', 'X')}</div>`
      : `<small>Writing</small><div class="selected">${row(icon('BookOpen'), '<mark>Typhoon</mark> T1 — Our Experiment Towards State-of-the-Art Reasoning Model', 'Blog · English · Jan 23, 2025', 'CornerDownLeft')}</div><small>Projects</small>${row(icon('Boxes'), '<mark>Typhoon</mark> Application Week', 'Project · 2025') + row(icon('Boxes'), '<mark>Typhoon</mark> T1', 'Project · 2025')}`;
  return overlay(
    home,
    'Site search',
    field + chips(['All', 'Blog', 'Projects', 'Papers', 'Talks', 'Pages'], 'All') + matches,
    '<span>↑ ↓ Move\u3000 ↵ Open\u3000 Esc Close</span>' +
      (id === 'results' ? '<b>50 of 70 · More</b>' : '')
  );
}
