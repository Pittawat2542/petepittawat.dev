/* exported renderSelectedWork */
function renderSelectedWork(section, { dark, thai, full }) {
  const l = Number(thai);
  const template = document.createElement('template');
  template.innerHTML = `<article>
          <span class="index" aria-hidden="true"></span>
          <img alt="" width="1200" style="max-width: 100%" />
          <div class="copy">
            <div class="meta"><span></span><time></time></div>
            <div class="prompt"></div>
            <h3></h3>
            <p></p>
            <footer><div class="links"></div></footer>
          </div>
        </article>`;
  const works = [
    {
      title: 'Typhoon T1',
      year: 2025,
      type: ['Open model', 'โมเดลเปิด'],
      cover: 'projects/2025-typhoon-t1-open-thai-reasoning-model',
      question: ['How can a model reason in Thai?', 'โมเดลจะให้เหตุผลเป็นภาษาไทยได้อย่างไร?'],
      copy: [
        'I helped build an open model to study how extra reasoning time affects answers to questions in Thai.',
        'ผมร่วมพัฒนาโมเดลเปิดเพื่อศึกษาว่าการให้เวลาคิดเพิ่มส่งผลต่อคำตอบของคำถามภาษาไทยอย่างไร',
      ],
      links: [
        {
          label: 'Model',
          href: 'https://huggingface.co/scb10x/llama3.2-typhoon2-t1-3b-research-preview',
        },
        { label: 'Paper', href: 'https://arxiv.org/abs/2502.09042' },
      ],
    },
    {
      title: 'Prior Prompt Engineering',
      full: 'Prior Prompt Engineering for Reinforcement Fine-Tuning',
      year: 2025,
      type: ['EMNLP', 'EMNLP'],
      cover: 'publications/2025-prior-prompt-engineering-for-reinforcement-fine-tuning',
      question: [
        'Can training prompts shape how a model reasons?',
        'พรอมป์ที่ใช้ระหว่างฝึกเปลี่ยนวิธีให้เหตุผลของโมเดลได้ไหม?',
      ],
      copy: [
        'We found that changing the prompts used during reinforcement fine-tuning led models to adopt different reasoning strategies.',
        'เราพบว่าเมื่อเปลี่ยนพรอมป์ที่ใช้ระหว่างการปรับจูนแบบเสริมกำลัง โมเดลก็เรียนรู้วิธีให้เหตุผลที่ต่างกัน',
      ],
      links: [{ label: 'Paper', href: 'https://arxiv.org/abs/2505.14157' }],
    },
    {
      title: 'Themis',
      year: 2025,
      type: ['Open source', 'โอเพนซอร์ส'],
      cover: 'projects/2025-themis',
      question: ['How do you compare model runs?', 'เราจะเปรียบเทียบผลการทดลองแต่ละครั้งได้อย่างไร?'],
      copy: [
        'I built a lightweight tool for evaluating language models and comparing results across experiments.',
        'ผมสร้างเครื่องมือขนาดเล็กสำหรับประเมินโมเดลภาษาและเปรียบเทียบผลจากการทดลองหลายครั้ง',
      ],
      links: [{ label: 'GitHub', href: 'https://github.com/Pittawat2542/themis' }],
    },
  ];
  const cards = works.map((work, i) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.style.setProperty('--tone', ['var(--blue)', 'var(--violet)', 'var(--success-text)'][i]);
    card.querySelector('img').src =
      '../public/visual/cards/' + work.cover + (dark ? '' : '.light') + '.webp';
    card.querySelector('.index').textContent = '0' + (i + 1);
    card.querySelector('.meta span').textContent = work.type[l];
    card.querySelector('time').textContent = work.year;
    card.querySelector('h3').textContent = full && work.full ? work.full : work.title;
    card.querySelector('.prompt').textContent = work.question[l];
    card.querySelector('p').textContent = work.copy[l];
    for (const [j, link] of work.links.entries()) {
      const a = document.createElement('a');
      a.className = 'site-button site-button--' + (j ? 'subtle' : 'soft');
      a.href = link.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const label = l
        ? { Paper: 'อ่านบทความ', Model: 'ดูโมเดล' }[link.label] || link.label
        : link.label;
      a.setAttribute('aria-label', label + ' · ' + work.title);
      a.innerHTML =
        '<span></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>';
      a.querySelector('span').textContent = label;
      card.querySelector('.links').append(a);
    }
    return card;
  });
  section.querySelector('.works').replaceChildren(...cards);
}
