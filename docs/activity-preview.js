/* exported activityExamples, renderActivity */
function activityExamples() {
  return [
    {
      icon: 'FileText',
      venue: 'arXiv',
      date: '2026-09',
      kind: ['Preprint', 'บทความวิจัย'],
      name: 'When a Kindergartener Solves Calculus',
      long: 'When a Kindergartener Solves Calculus: Measuring Capability Leakage in Role-Prompted Reasoning Models',
      url: 'https://arxiv.org/abs/2609.39846',
      before: ['We shared', 'เราเผยแพร่'],
      after: ['on arXiv.', 'บน arXiv'],
      context: [
        'A study of how well reasoning models stay within the limits of an assigned role.',
        'ศึกษาว่าโมเดลให้เหตุผลได้เกินขอบเขตของบทบาทที่ได้รับหรือไม่',
      ],
    },
    {
      icon: 'Mic',
      venue: 'Grande Centre Point Lumphini',
      date: '2026-06-18',
      kind: ['Panel', 'เสวนา'],
      name: 'Connect the Dots 2026',
      long: 'Connect the Dots 2026: Realizing Sovereign AI – Thailand’s LLM Direction',
      url: 'https://bridge.bdi.or.th/events/ctd-18jun-ai-llm/',
      before: ['I joined a panel at', 'ผมร่วมเสวนาที่งาน'],
      after: ['on the role of research in sovereign AI.', 'เรื่องบทบาทของงานวิจัยต่ออธิปไตยทาง AI'],
      context: [
        'I joined a panel on the role of research in sovereign AI.',
        'ผมร่วมเสวนาเรื่องบทบาทของงานวิจัยต่ออธิปไตยทาง AI',
      ],
    },
    {
      icon: 'CodeXml',
      venue: 'SIT, KMUTT',
      date: '2026-05-31',
      kind: ['Judge', 'กรรมการ'],
      name: 'SIT Hackathon 2026',
      before: ['I judged', 'ผมเป็นกรรมการตัดสิน'],
      after: [
        'for first-year computer science students at KMUTT.',
        'สำหรับนักศึกษาวิทยาการคอมพิวเตอร์ชั้นปีที่ 1 ที่ มจธ.',
      ],
      context: [
        'I judged projects by first-year computer science students at KMUTT.',
        'ผมตัดสินผลงานของนักศึกษาวิทยาการคอมพิวเตอร์ชั้นปีที่ 1 ที่ มจธ.',
      ],
    },
  ];
}
function renderActivity(section, style, thai, full, items = activityExamples()) {
  const l = Number(thai);
  const list = section.querySelector('.updates');
  list.className = 'updates ' + style;
  const combined = ['inline', 'stacked', 'essentials'].includes(style);
  const compact = combined || ['single', 'source', 'brief'].includes(style);
  list.classList.toggle('compact', compact);
  if (combined) list.classList.add('combined', 'single');
  const icon = id => '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  list.innerHTML = items
    .map(item => {
      const date = new Intl.DateTimeFormat(thai ? 'th-TH-u-ca-gregory' : 'en-GB', {
        month: 'short',
        year: 'numeric',
        day: item.date.length > 7 ? 'numeric' : undefined,
        timeZone: 'UTC',
      }).format(new Date(item.date));
      const time = '<time datetime="' + item.date + '">' + date + '</time>';
      const mark = '<span class="mark">' + icon(item.icon) + '</span>';
      const name = full && item.long ? item.long : item.name;
      const lastWord = name.lastIndexOf(' ') + 1;
      const linkedName =
        name.slice(0, lastWord) +
        '<span class="link-end">' +
        name.slice(lastWord) +
        '&nbsp;' +
        icon('ArrowUpRight') +
        '</span>';
      const title = item.url
        ? '<a href="' + item.url + '">' + linkedName + '</a>'
        : '<strong>' + name + '</strong>';
      if (compact) {
        const category = '<span class="kind">' + item.kind[l] + '</span>';
        const node =
          combined || style === 'source' ? mark : '<span class="node" aria-hidden="true"></span>';
        let copy;
        if (combined) {
          const venue = item.venue ? `<span class="venue">${item.venue}</span>` : '';
          const heading = `<h3>${title}</h3>`;
          copy =
            style === 'stacked'
              ? `<div class="caption">${category}${venue}</div>${heading}`
              : category + heading + (style === 'inline' ? venue : '');
        }
        if (style === 'single') copy = `${category}<h3>${title}</h3>`;
        if (style === 'source')
          copy = `<h3>${title}</h3><div class="origin">${category} · ${item.venue}</div>`;
        if (style === 'brief') copy = `<p>${item.before[l]} ${title} ${item.after[l]}</p>`;
        return `<li data-icon="${item.icon}">${time}${node}<div class="entry">${copy}</div></li>`;
      }
      if (['rail', 'dated', 'inset'].includes(style)) {
        const kind = '<span class="kind">' + item.kind[l] + '</span>';
        const body = '<h3>' + title + '</h3><p>' + item.context[l] + '</p>';
        const node = '<span class="node" aria-hidden="true"></span>';
        if (style === 'dated')
          return `<li>${time}${node}<div class="entry">${mark}<div class="details">${kind}${body}</div></div></li>`;
        if (style === 'inset')
          return `<li><div class="entry">${mark}<div class="details"><div class="byline">${kind}${time}</div>${body}</div></div></li>`;
        return `<li>${mark}<div class="entry"><div class="stamp">${time}${kind}</div>${body}</div></li>`;
      }
      if (style === 'dispatch')
        return (
          '<li>' +
          time +
          mark +
          '<p>' +
          item.before[l] +
          ' ' +
          title +
          ' ' +
          item.after[l] +
          '</p></li>'
        );
      return (
        '<li>' +
        mark +
        '<div class="stamp">' +
        time +
        '<span>' +
        item.kind[l] +
        '</span></div><h3>' +
        title +
        '</h3><p>' +
        item.context[l] +
        '</p></li>'
      );
    })
    .join('');
}
