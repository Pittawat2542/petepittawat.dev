/* exported renderInterests */
function renderInterests(section, l, showExamples, disclosure = false) {
  const drawings = document.createElement('template');
  drawings.innerHTML = `
        <svg viewBox="0 0 160 80" aria-hidden="true">
          <path class="guide" d="M8 60H152M8 20H152M8 40H152" />
          <path d="M10 59C38 59 41 18 72 35S112 50 150 16" />
          <path opacity=".45" d="M10 59C38 59 41 28 72 45S112 60 150 37" />
          <circle cx="10" cy="59" r="4" />
          <circle class="solid" cx="72" cy="35" r="5" />
          <circle cx="150" cy="16" r="5" />
        </svg>
        <svg viewBox="0 0 160 80" aria-hidden="true">
          <path d="M10 40H40Q48 40 54 32L64 19Q70 12 79 12H112Q120 12 126 20L138 40H150" />
          <path class="guide" d="M40 40H139M40 40Q48 40 54 48L64 61Q70 68 79 68H111" />
          <circle cx="10" cy="40" r="4" />
          <circle class="solid" cx="41" cy="40" r="5" />
          <circle cx="85" cy="12" r="5" />
          <circle cx="85" cy="40" r="4" />
          <circle cx="85" cy="68" r="4" />
          <circle class="solid" cx="150" cy="40" r="5" />
        </svg>
        <svg viewBox="0 0 160 80" aria-hidden="true">
          <path d="M12 48H40L60 24H94L114 48H148" />
          <path class="guide" d="M40 48L60 68H94L114 48" />
          <circle cx="12" cy="48" r="4" />
          <circle cx="40" cy="48" r="4" />
          <circle cx="77" cy="24" r="12" />
          <path d="M71 24l4 4 8-9" />
          <circle cx="77" cy="68" r="4" />
          <circle cx="114" cy="48" r="4" />
          <circle class="solid" cx="148" cy="48" r="5" />
        </svg>
      `;
  const illustrations = drawings.content.children;
  const topics = [
    [
      'Activity',
      ['Behavior shaping', 'การกำหนดพฤติกรรม'],
      [
        'How can models learn useful new behaviors while preserving the ones they already have?',
        'โมเดลจะเรียนรู้พฤติกรรมใหม่ที่เป็นประโยชน์โดยยังคงพฤติกรรมเดิมไว้ได้อย่างไร?',
      ],
      [
        'Can we teach a model to double-check difficult answers while keeping its replies to simple questions concise?',
        'เราจะฝึกให้โมเดลตรวจทานคำตอบของโจทย์ยากโดยยังตอบคำถามง่าย ๆ ได้กระชับเหมือนเดิมได้ไหม?',
      ],
    ],
    [
      'BrainCircuit',
      ['Test-time scaling', 'การเพิ่มทรัพยากรขณะอนุมาน'],
      [
        'How can models balance exploration and exploitation on a fixed compute budget?',
        'โมเดลจะแบ่งทรัพยากรที่มีจำกัดระหว่างการลองวิธีใหม่กับการใช้วิธีที่ได้ผลอยู่แล้วให้คุ้มค่าได้อย่างไร?',
      ],
      [
        'With time for one more attempt, should a model refine its best solution or try a different approach?',
        'ถ้ามีเวลาลองอีกครั้งเดียว โมเดลควรปรับปรุงวิธีที่ดีที่สุดที่มีอยู่หรือลองวิธีอื่น?',
      ],
    ],
    [
      'ChartColumn',
      ['Evaluation', 'การประเมินเอเจนต์'],
      [
        'How can we evaluate each decision an agent makes as conditions change?',
        'เราจะประเมินการตัดสินใจของเอเจนต์ระหว่างที่สภาพแวดล้อมเปลี่ยนไป โดยไม่ดูแค่ผลลัพธ์สุดท้ายได้อย่างไร?',
      ],
      [
        'A train is cancelled while two agents are planning a trip. Both find the same replacement. How quickly did each notice the change and revise its plan?',
        'เมื่อรถไฟถูกยกเลิกระหว่างวางแผนเดินทาง เอเจนต์สองตัวหาขบวนใหม่ได้เหมือนกัน แต่ละตัวรู้ตัวและปรับแผนได้เร็วแค่ไหน?',
      ],
    ],
  ];
  const cards = topics.map(([icon, name, question, example], i) => {
    const card = document.createElement(disclosure ? 'details' : 'div');
    card.className = 'interest';
    const label = document.createElement(disclosure ? 'summary' : 'div');
    if (!disclosure) label.style.display = 'contents';
    label.innerHTML =
      '<span aria-hidden="true" class="number">0' +
      (i + 1) +
      '</span><span class="area"><svg aria-hidden="true"><use href="#i-' +
      icon +
      '"/></svg>' +
      name[l] +
      '</span><span class="question">' +
      question[l] +
      '</span>';
    const art = illustrations[i].cloneNode(true);
    art.classList.add('illustration');
    const text = document.createElement('p');
    text.className = 'example';
    text.textContent = example[l];
    if (disclosure) {
      card.open = showExamples;
      card.append(label, text);
    } else {
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', name[l]);
      text.hidden = !showExamples;
      card.append(art, label, text);
    }
    return card;
  });
  section.querySelector('.grid').replaceChildren(...cards);
}
