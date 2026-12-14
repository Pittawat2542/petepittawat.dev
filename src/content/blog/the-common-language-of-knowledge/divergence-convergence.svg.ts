import { diagram, label, icon, arrow, hub } from './diagram.ts';

export default diagram(
  ['How AI reconnects disciplines', 'AI เชื่อมศาสตร์ต่าง ๆ เข้าหากัน'],
  [
    'Natural philosophy branches into four fields that share ideas through AI.',
    'ปรัชญาธรรมชาติแตกแขนงเป็นสี่ศาสตร์ที่แลกเปลี่ยนแนวคิดผ่าน AI',
  ],
  t => {
    const fields = [
      ['physics', t('Physics', 'ฟิสิกส์')],
      ['lab', t('Chemistry', 'เคมี')],
      ['biology', t('Biology', 'ชีววิทยา')],
      ['economy', t('Economics', 'เศรษฐศาสตร์')],
    ] as const;
    return (
      fields
        .map(([key, name], i) => {
          const y = 154 + i * 114;
          return (
            arrow(`M208 325C264 325 248 ${y} 304 ${y}`) +
            arrow(`M586 ${y}C645 ${y} 620 ${282 + i * 28} 681 ${282 + i * 28}`) +
            icon(360, y, key) +
            label(490, y, name)
          );
        })
        .join('') +
      icon(136, 325, 'book', 1.48) +
      label(136, 427, t('Natural', 'ปรัชญา')) +
      label(136, 471, t('philosophy', 'ธรรมชาติ')) +
      hub(764, 325) +
      label(764, 427, t('A common', 'ภาษากลาง')) +
      label(764, 471, t('language', 'ของความรู้'))
    );
  }
);
