/* global peteBrand, browlineMotion */

export function bindMark(root) {
  const image = root.querySelector('.new img.mark');
  if (!image) return;
  image.outerHTML = peteBrand.motionIcon('mark');
  const mark = root.querySelector('.new .mark');
  const card = root.closest('article');
  const play = () => browlineMotion.playLogo(mark);
  const target = card ?? mark;
  const link = card?.querySelector('.caption a');
  target.addEventListener('pointerenter', play);
  link?.addEventListener('focus', play);
  return () => {
    target.removeEventListener('pointerenter', play);
    link?.removeEventListener('focus', play);
    mark.replaceWith(image);
  };
}
