import { diagram, label, icon, arrow, hub } from './diagram.ts';

export default diagram(
  ['Sharing tools and sharing ideas', 'จากเครื่องมือร่วมสู่ภาษากลาง'],
  [
    'Computer science supplies tools to separate fields. AI lets the same fields explore questions together.',
    'วิทยาการคอมพิวเตอร์ส่งเครื่องมือให้แต่ละศาสตร์ ส่วน AI เปิดพื้นที่ให้หลายศาสตร์ตั้งคำถามร่วมกัน',
  ],
  t => {
    const fields = [
      ['physics', t('Physics', 'ฟิสิกส์')],
      ['biology', t('Biology', 'ชีววิทยา')],
      ['economy', t('Economics', 'เศรษฐศาสตร์')],
      ['idea', t('Philosophy', 'ปรัชญา')],
    ] as const;
    return (
      '<path class="orbit" d="M450 117V543"/>' +
      [230, 670]
        .map((x, i) => {
          const links = i
            ? `<circle class="orbit" r="177" fill-opacity=".06" style="fill:var(--accent)"/>
 ${arrow('M-66-126Q0-171 66-126')}${arrow('M143-91Q194 0 143 87')}${arrow('M66 126Q0 171-66 126')}${arrow('M-143 87Q-194 0-143-91')}`
            : [-1, 1]
                .map(
                  s => arrow(`M${s * 38}-68L${s * 80}-103`) + arrow(`M${s * 38} 68L${s * 80} 101`)
                )
                .join('');
          return (
            `<g transform="translate(${x} 309)">${links}
 ${hub(0, 0, i ? 'AI' : 'CS')}
 ${fields
   .map(([key, name], j) => {
     const dx = j % 2 ? 113 : -113,
       dy = j < 2 ? -132 : 128;
     return icon(dx, dy, key, 0.89) + label(dx, dy + (j < 2 ? -59 : 63), name, 'detail');
   })
   .join('')}</g>` +
            label(
              x,
              554,
              i ? t('A shared language', 'ภาษากลาง') : t('Shared tools', 'เครื่องมือร่วม'),
              'key'
            )
          );
        })
        .join('')
    );
  }
);
