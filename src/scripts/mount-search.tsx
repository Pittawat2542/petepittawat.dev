// This React root mounts outside Astro islands. Run the React Refresh preamble first.
import 'astro:scripts/before-hydration.js';
import searchStyles from '@/components/search/search.css?inline';
import { createRoot } from 'react-dom/client';
import SearchModal from '@/components/search/SearchModal';

let mounted = false;

export function mountSearch() {
  if (mounted) return;
  const host = document.getElementById('search-modal-host');
  if (!host) return;
  host.replaceChildren();
  const style = document.createElement('style');
  style.textContent = searchStyles;
  document.head.append(style);
  createRoot(host).render(<SearchModal />);
  mounted = true;
}
