import { diagram, label, icon, hub } from './diagram.ts';

export default diagram(
  ['Language as a lens for thought', 'ภาษาเป็นเลนส์ของความคิด'],
  [
    'AI connects Thai, English, programming, physics, economics and biology while each retains its own vocabulary.',
    'AI เชื่อมภาษาไทย ภาษาอังกฤษ ภาษาโปรแกรม ฟิสิกส์ เศรษฐศาสตร์ และชีววิทยา โดยแต่ละภาษายังคงมีศัพท์เฉพาะของตัวเอง',
  ],
  t => {
    const lenses = [
      [450, 137, 'physics', t('Physics', 'ฟิสิกส์'), t('Force · energy', 'แรง · พลังงาน')],
      [155, 200, 'code', t('Programming', 'ภาษาโปรแกรม'), 'Python · TypeScript'],
      [745, 200, 'biology', t('Biology', 'ชีววิทยา'), t('Genes · proteins', 'ยีน · โปรตีน')],
      [155, 398, 'speech', t('Thai', 'ภาษาไทย'), t('Kreng jai', 'ความเกรงใจ')],
      [745, 398, 'speech', t('English', 'ภาษาอังกฤษ'), t('Time · tense', 'เวลา · กาล')],
      [
        450,
        471,
        'economy',
        t('Economics', 'เศรษฐศาสตร์'),
        t('Utility · incentives', 'อรรถประโยชน์ · แรงจูงใจ'),
      ],
    ] as const;
    return (
      [-38, 0, 38]
        .map(
          angle =>
            `<ellipse rx="186" ry="73" transform="translate(450 338) scale(1 .64) rotate(${angle})" class="orbit" style="stroke:var(--line)" opacity=".65"/>`
        )
        .join('') +
      hub(450, 338) +
      lenses
        .map(
          ([x, y, key, name, example]) =>
            icon(x, y, key, 0.86) + label(x, y + 58, name) + label(x, y + 90, example, 'detail')
        )
        .join('')
    );
  }
);
