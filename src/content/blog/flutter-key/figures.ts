import { box, diagram, label, line } from '../../../lib/article-diagram';

function trees(mode: 'widgets' | 'state' | 'keys') {
  return diagram(590, t => {
    const keyed = mode === 'keys';
    const swapped = mode !== 'widgets';
    const title = keyed
      ? t('Keys preserve identity', 'Key ช่วยระบุตัวตน')
      : swapped
        ? t('Reordering without keys', 'สลับลำดับโดยไม่มี Key')
        : t('Widgets and elements', 'Widget และ Element');
    function tree(x: number, name: string) {
      return (
        label(x, 126, name, 27, 'accent') +
        box(x - 122, 160, 244, 58, 'ice', 20) +
        label(x, 189, 'Column', 25, 'navy') +
        `<g transform="translate(${x} 0) scale(${x < 450 ? 1 : -1} 1)">
          ${line('M-100 218V228Q-100 238 -110 238H-156Q-166 238 -166 248V423Q-166 435 -154 435H-138M-166 302h28')}
        </g>`
      );
    }
    function child(x: number, y: number, id: string, element: boolean) {
      const second = id === 'B';
      const color = second ? 'violet' : 'blue';
      const subtitle = element && swapped ? 'State ' + id : 'AppContainer';
      const badge = keyed
        ? `<g transform="translate(${x - 40} ${y - 20})" fill="none" stroke="#ffdb7a" stroke-width="5" stroke-linecap="round"><circle cx="-10" r="8"/><path d="M-2 0H18M11 0v7M18 0v5"/></g>`
        : '';
      return (
        box(x - 138, y - 52, 276, 104, color, 24) +
        badge +
        label(
          x + (keyed ? 24 : 0),
          y - 20,
          keyed ? 'Key ' + id : (element ? 'Element ' : 'Widget ') + id,
          26,
          'white'
        ) +
        label(x, y + 20, subtitle, 22, 'white')
      );
    }
    const links = keyed
      ? line('M545 302C462 302 438 435 355 435', true) +
        '<path d="M545 435C462 435 438 302 355 302" fill="none" stroke="var(--center)" stroke-width="14"/>' +
        line('M545 435C462 435 438 302 355 302', true)
      : line('M545 302H355', true) + line('M545 435H355', true);
    const note = keyed
      ? t('State follows the matching key.', 'State ย้ายตาม Key ที่ตรงกัน')
      : swapped
        ? t('Widgets swap places. State stays in its slot.', 'Widget สลับตำแหน่ง แต่ State ยังอยู่ที่เดิม')
        : t('Each AppContainer has its own element.', 'AppContainer แต่ละตัวมี Element ของตัวเอง');
    return (
      label(450, 57, title, 36, 'head') +
      tree(216, t('Widget tree', 'ต้นไม้ Widget')) +
      tree(684, t('Element tree', 'ต้นไม้ Element')) +
      links +
      child(216, 302, swapped ? 'B' : 'A', false) +
      child(216, 435, swapped ? 'A' : 'B', false) +
      child(684, 302, 'A', true) +
      child(684, 435, 'B', true) +
      label(450, 538, note, 25, 'body')
    );
  });
}
export const flutter = { trees: trees('widgets'), state: trees('state'), keys: trees('keys') };
