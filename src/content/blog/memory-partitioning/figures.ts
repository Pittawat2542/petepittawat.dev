import { box, diagram, label, line } from '../../../lib/article-diagram';

const equal = Array<number>(8).fill(8);
const unequal = [1, 1, 2, 4, 8, 16, 32];
const fragmented = [8, 4, 16, 4, 8, 4, 16, 4];
const active = [8, 0, 16, 0, 8, 0, 16, 0];

// The chip is drawn at six units per MB. Striping marks reserved but unused memory.
function bank(x: number, sizes: number[], used: number[] = [], free = '') {
  const contacts = Array.from(
    { length: 9 },
    (_, i) => `M${x - 149} ${150 + i * 44}h${sizes === unequal ? 26 : 298}`
  ).join('');
  let y = 134,
    process = 0;
  const slots = sizes
    .map((size, i) => {
      const top = y,
        h = size * 6,
        amount = used[i] ?? 0;
      y += h;
      if (amount) process++;
      const name = amount ? 'P' + process : free;
      const fill = amount ? (process % 2 ? 'blue' : 'violet') : 'mint';
      let row = `<rect x="${x - 111}" y="${top + 1}" width="222" height="${h - 2}" rx="${Math.min(8, h / 5)}" fill="url(#${fill})"/>`;
      if (amount && amount < size)
        row += `<rect x="${x - 111}" y="${top + amount * 6}" width="222" height="${h - amount * 6 - 1}" fill="url(#waste${x})"/>`;
      if (sizes === unequal) {
        const target = [128, 168, 208, 248, 288, 339, 428][i];
        if (target === undefined) throw new Error(`Missing label position for partition ${i + 1}`);
        row +=
          line(`M${x + 112} ${top + h / 2}L${x + 176} ${target}`) +
          label(x + 253, target, `${name ? name + ' · ' : ''}${size} MB`, 21);
      } else if (amount && amount < size) row += label(x + 190, top + h / 2, name, 23, 'accent');
      else
        row += label(
          x,
          top + h / 2,
          `${name ? name + ' · ' : ''}${size} MB`,
          h < 40 ? 19 : h > 200 ? 44 : 25,
          amount ? 'white' : 'navy'
        );
      return row;
    })
    .join('');
  return (
    `<pattern id="waste${x}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#253f72"/><path d="M0 12L12 0" stroke="#ffcf68" stroke-width="2"/></pattern>
  <path d="${contacts}" stroke="#eab654" stroke-width="13" stroke-linecap="round"/>` +
    box(x - 132, 111, 264, 430, 'ice', 28) +
    `<rect x="${x - 116}" y="128" width="232" height="396" rx="13" fill="#142e63"/>` +
    slots
  );
}

function heading(title: string) {
  return label(450, 55, title, 36, 'head');
}
function insight(x: number, metric: string, detail: string, extra: string) {
  return (
    `<ellipse cx="${x}" cy="249" rx="147" ry="78" transform="rotate(-12 ${x} 249)" fill="none" stroke="var(--rim)" stroke-width="2.5" stroke-dasharray="5 8"/>
  <use href="#spark" x="${x + 110}" y="179"/>` +
    label(x, 249, metric, 58, 'accent') +
    label(x, 381, detail, 27) +
    label(x, 430, extra, 23, 'body')
  );
}
function compare() {
  return line('M401 326H498', true);
}
export const memory = {
  equal: diagram(
    590,
    t =>
      heading(t('Equal partitions', 'แบ่งพื้นที่เท่ากัน')) + bank(225, [64]) + compare() + bank(675, equal)
  ),
  capacity: diagram(
    590,
    t =>
      heading(t('Two free partitions', 'เหลือพื้นที่ว่างสองช่อง')) +
      bank(228, equal, equal.slice(0, 6), t('Free', 'ว่าง')) +
      insight(
        620,
        '12 MB',
        t('Process 7 must wait', 'โพรเซสที่ 7 ต้องรอ'),
        t('Each slot holds only 8 MB', 'แต่ละช่องจุได้เพียง 8 MB')
      )
  ),
  internal: diagram(
    590,
    t =>
      heading(t('Internal fragmentation', 'พื้นที่สูญเปล่าภายในช่อง')) +
      bank(
        210,
        equal,
        equal.map(() => 2)
      ) +
      insight(
        641,
        '2 MB',
        t('Used per 8 MB slot', 'ใช้งานต่อช่องขนาด 8 MB'),
        t('Stripes show 6 MB wasted', 'ลายเฉียงคือพื้นที่ที่เสียไป 6 MB')
      )
  ),
  unequal: diagram(
    590,
    t =>
      heading(t('Unequal partitions', 'แบ่งพื้นที่ไม่เท่ากัน')) +
      bank(196, unequal) +
      insight(
        682,
        '64 MB',
        t('Seven fixed slots', 'เจ็ดช่องขนาดคงที่'),
        t('From 1 MB to 32 MB', 'ตั้งแต่ 1 MB ถึง 32 MB')
      )
  ),
  occupied: diagram(
    590,
    t =>
      heading(t('Six processes of 1 MB each', 'หกโพรเซส ขนาดโพรเซสละ 1 MB')) +
      bank(196, unequal, [0, 1, 1, 1, 1, 1, 1], t('Free', 'ว่าง')) +
      insight(
        682,
        '32 MB',
        t('P6 holds this slot', 'P6 ครองช่องใหญ่ที่สุด'),
        t('Only 1 MB is available', 'เหลือช่องว่างเพียง 1 MB')
      )
  ),
  external: diagram(
    590,
    t =>
      heading(t('External fragmentation', 'พื้นที่ว่างกระจัดกระจาย')) +
      bank(228, fragmented, active) +
      insight(
        620,
        '16 MB',
        t('Four gaps of 4 MB each', 'ช่องว่างสี่ช่อง ช่องละ 4 MB'),
        t('No single gap fits 16 MB', 'ไม่มีช่องใดจุได้ 16 MB')
      )
  ),
  compaction: diagram(
    590,
    t =>
      heading(t('Compaction', 'การย้ายโพรเซสมาชิดกัน')) +
      bank(225, fragmented, active) +
      compare() +
      bank(675, [8, 16, 8, 16, 16], [8, 16, 8, 16], t('Free', 'ว่าง'))
  ),
};
