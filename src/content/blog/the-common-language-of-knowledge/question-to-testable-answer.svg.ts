import { diagram, label, icon, arrow } from './diagram.ts';

export default diagram(
  ['From question to testable answer', 'จากคำถามสู่คำตอบที่ทดสอบได้'],
  [
    'AI helps researchers form hypotheses, simulate ideas and design experiments. They still have to test the answer.',
    'AI ช่วยตั้งสมมติฐาน จำลอง และออกแบบการทดลอง นักวิจัยยังต้องทดสอบคำตอบจริง',
  ],
  t => {
    const steps = [
      ['idea', t('Hypothesis', 'สมมติฐาน'), t('Skills to learn', 'ทักษะที่ต้องเรียนรู้')],
      ['code', t('Simulation', 'การจำลอง'), t('Compute costs', 'ต้นทุนการคำนวณ')],
      ['lab', t('Test design', 'ออกแบบทดลอง'), t('Planning', 'วางแผนการทดลอง')],
    ] as const;
    return (
      label(450, 130, t('Before AI', 'ก่อนมี AI'), 'key') +
      '<path class="flow" style="stroke:var(--body)" stroke-dasharray="7 10" d="M110 237Q182 118 267 197T450 257T627 197T788 237"/>' +
      label(450, 360, t('With AI assistance', 'เมื่อมี AI ช่วย'), 'key') +
      '<path class="orbit" d="M96 310H804"/>' +
      steps
        .map(([key, name, barrier], i) => {
          const x = 253 + 197 * i;
          return (
            label(x, i === 1 ? 222 : 269, barrier, 'detail') +
            arrow(`M${x - 145} 444h93`) +
            icon(x, 444, key) +
            label(x, 516, name, 'detail')
          );
        })
        .join('') +
      arrow('M700 444H790') +
      [237, 444]
        .map(
          y =>
            `<circle cx="66" cy="${y}" r="33" fill="#2c61ce"/>` +
            label(66, y, '?', 'core') +
            icon(834, y, 'book', 0.83) +
            label(834, y === 237 ? 291 : 516, t('Answer', 'คำตอบ'), 'detail')
        )
        .join('') +
      label(
        450,
        568,
        t('Researchers still need to test the answer.', 'นักวิจัยยังต้องทดสอบคำตอบด้วยการทดลองจริง'),
        'key'
      )
    );
  }
);
