const key = 'site-motion-paused';
const root = document.documentElement;
const controls = document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]');

function sync(paused: boolean) {
  root.toggleAttribute('data-motion-paused', paused);
  for (const control of controls) {
    control.hidden = false;
    control.setAttribute('aria-pressed', String(paused));
  }
  document.dispatchEvent(new Event('site-motion-change'));
}

function restore() {
  try {
    sync(localStorage.getItem(key) === 'true');
  } catch {
    sync(root.hasAttribute('data-motion-paused'));
  }
}

for (const control of controls) {
  control.addEventListener('click', () => {
    const paused = !root.hasAttribute('data-motion-paused');
    sync(paused);
    try {
      localStorage.setItem(key, String(paused));
    } catch {
      // The controls still work on this page when storage is blocked.
    }
  });
}

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) restore();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) restore();
});
restore();
