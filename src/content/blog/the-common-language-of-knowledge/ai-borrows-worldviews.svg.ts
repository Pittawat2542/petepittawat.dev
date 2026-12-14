import { diagram, label, icon, arrow, hub } from './diagram.ts';

export default diagram(
  ['How ideas become computations', 'จากแนวคิดสู่สิ่งที่คำนวณได้'],
  [
    'AI borrows concepts from physics, biology, psychology, economics and philosophy to build equations, algorithms and systems.',
    'AI ยืมแนวคิดจากฟิสิกส์ ชีววิทยา จิตวิทยา เศรษฐศาสตร์และปรัชญามาสร้างสมการ อัลกอริทึมและระบบ',
  ],
  t => {
    const sources = [
      ['physics', t('Physics', 'ฟิสิกส์'), t('Energy landscapes', 'ภูมิทัศน์พลังงาน')],
      ['biology', t('Biology', 'ชีววิทยา'), t('Neurons', 'เซลล์ประสาท')],
      ['mind', t('Psychology', 'จิตวิทยา'), t('Attention', 'ความสนใจ')],
      ['economy', t('Economics', 'เศรษฐศาสตร์'), t('Incentives', 'แรงจูงใจ')],
      ['idea', t('Philosophy', 'ปรัชญา'), t('Agency', 'การกระทำโดยอิสระ')],
    ] as const;
    const outputs = [
      ['equation', t('Equations', 'สมการ')],
      ['code', t('Algorithms', 'อัลกอริทึม')],
      ['model', t('Systems', 'ระบบ')],
    ] as const;
    return (
      sources
        .map(([key, name, example], i) => {
          const y = 144 + 99 * i;
          return (
            icon(66, y, key, 0.84) +
            label(217, y - 16, name) +
            label(217, y + 17, example, 'detail') +
            arrow(`M345 ${y}C405 ${y} 369 ${294 + i * 24} 422 ${294 + i * 24}`)
          );
        })
        .join('') +
      outputs
        .map(([key, name], i) => {
          const y = 177 + 165 * i;
          return (
            arrow(`M578 ${301 + i * 41}Q630 ${y} 677 ${y}`) +
            icon(758, y, key) +
            label(758, y + 66, name)
          );
        })
        .join('') +
      hub(500, 342)
    );
  }
);
