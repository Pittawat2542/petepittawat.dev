import { box, diagram, label, line, type Surface } from '../../../lib/article-diagram';

export const transformer = diagram(1160, t => {
  const norm = t('Add & normalize', 'บวกและปรับมาตรฐาน');
  const feed = t('Feed-forward', 'โครงข่ายป้อนไปข้างหน้า');
  const attention = t('Multi-head attention', 'Attention หลายหัว');
  function node(x: number, y: number, text: string, color: Surface) {
    return (
      box(x - 136, y - 26, 272, 52, color) +
      label(x, y, text, 21, color === 'blue' || color === 'violet' ? 'white' : 'navy')
    );
  }
  // Each sublayer has a residual path that bypasses the operation.
  function layer(x: number, y: number, operation: string, color: Surface) {
    return (
      node(x, y, operation, color) +
      line(`M${x} ${y - 26}v-28`, true) +
      node(x, y - 80, norm, 'mint') +
      line(`M${x} ${y + 46}h-154v-126h18`, true)
    );
  }
  function inputs(x: number, text: string) {
    return (
      label(x, 1110, text) +
      line(`M${x} 1082V1056`, true) +
      node(x, 1028, 'Embedding', 'ice') +
      line(`M${x} 1002V972`, true) +
      `<circle cx="${x}" cy="954" r="17" fill="var(--empty)" stroke="var(--line)" stroke-width="2"/>` +
      label(x, 953, '+', 26) +
      line(`M${x} 937V846`, true) +
      label(x - 112, 939, t('Position', 'ตำแหน่ง'), 20) +
      line(`M${x - 162} 960h142`, true)
    );
  }
  function block(x: number, top: number, name: string) {
    return (
      box(x - 176, top, 352, 890 - top, 'empty', 30) +
      label(x, top - 34, name + ' × N', 28, 'accent')
    );
  }
  return (
    label(220, 92, 'Transformer', 40, 'head') +
    network() +
    block(220, 510, t('Encoder', 'ตัวเข้ารหัส')) +
    block(680, 320, t('Decoder', 'ตัวถอดรหัส')) +
    inputs(220, t('Inputs', 'อินพุต')) +
    inputs(680, t('Shifted outputs', 'เอาต์พุตที่เลื่อนตำแหน่ง')) +
    layer(220, 820, attention, 'blue') +
    line('M220 714V656', true) +
    layer(220, 630, feed, 'violet') +
    layer(680, 820, t('Masked self-attention', 'Self-attention แบบปิดบัง'), 'blue') +
    line('M680 714V656', true) +
    layer(680, 630, t('Cross-attention', 'Attention ข้ามฝั่ง'), 'blue') +
    line('M680 524V466', true) +
    layer(680, 440, feed, 'violet') +
    line('M356 550H450V694H610V656', true) +
    line('M450 694H566V656', true) +
    label(
      220,
      382,
      t('Encoder output → keys & values', 'ผลจากตัวเข้ารหัส → Key และ Value'),
      22,
      'body'
    ) +
    line('M680 334V310H486V230H542', true) +
    node(680, 230, t('Linear', 'เชิงเส้น'), 'violet') +
    line('M680 204V166', true) +
    node(680, 140, 'Softmax', 'mint') +
    line('M680 114V78', true) +
    label(680, 52, t('Output probabilities', 'ความน่าจะเป็นของเอาต์พุต'), 26)
  );
});

function network() {
  const columns = [
    [185, 245, 305],
    [155, 215, 275, 335],
    [185, 245, 305],
  ];
  const colors = ['ice', 'blue', 'mint'];
  const edges = columns
    .flatMap((ys, i) =>
      ys.flatMap(y => (columns[i + 1] ?? []).map(next => `M${110 + i * 110} ${y}l110 ${next - y}`))
    )
    .join('');
  const nodes = columns
    .flatMap((ys, i) =>
      ys.map(
        y =>
          `<circle cx="${110 + i * 110}" cy="${y}" r="16" fill="url(#${colors[i]})" stroke="#649cff" stroke-width="3"/>`
      )
    )
    .join('');
  return `<ellipse cx="220" cy="245" rx="177" ry="91" transform="rotate(-15 220 245)" fill="none" stroke="var(--rim)" stroke-width="2" stroke-dasharray="5 7"/>
 <path d="${edges}" stroke="var(--line)" stroke-width="2.5" opacity=".65"/>${nodes}<use href="#spark" x="354" y="147"/>`;
}
