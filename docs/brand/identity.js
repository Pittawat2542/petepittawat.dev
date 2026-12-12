// Inline paths keep both Ps independently animatable when browsing the previews offline.
window.peteBrand = (() => {
  const path =
    'M0 0H64V23C64 37 55 46 42 46S20 37 20 23V14L15 9H0ZM29 9V23C29 32 34 37 42 37S55 32 55 23V9Z';
  function motionIcon(className) {
    return `<svg class="${className}" aria-hidden="true" viewBox="0 0 160 160" data-step="60">
      <rect width="160" height="160" rx="38" fill="var(--pittawat-blue)"/>
      <g transform="translate(14 59)" fill="var(--brand-on-primary)" fill-rule="evenodd">
        <g class="letter"><path d="${path}"/></g>
        <g class="letter"><path transform="translate(60)" d="${path}"/></g>
      </g>
    </svg>`;
  }
  return { path, motionIcon };
})();
