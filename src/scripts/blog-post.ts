import { badgeVariants } from '@/components/ui/core/badgeVariants';
import { buttonVariants } from '@/components/ui/navigation/buttonVariants';
/**
 * Blog post interactive functionality
 * Handles code block copy buttons and language detection
 */

function getAttribute(el: Element | null, key: string) {
  return el?.getAttribute(key) ?? '';
}

function detectLanguage(preEl: Element, codeEl: HTMLElement) {
  let lang = (
    getAttribute(preEl, 'data-language') ||
    getAttribute(preEl, 'data-lang') ||
    getAttribute(codeEl, 'data-language') ||
    getAttribute(codeEl, 'data-lang') ||
    ''
  ).toLowerCase();

  if (!lang) {
    const classes = `${codeEl.className ?? ''} ${preEl.className ?? ''}`.toLowerCase();
    const match = classes.match(/(?:language|lang)-([a-z0-9+#\\-]+)/);
    if (match) {
      lang = match[1] ?? '';
    }
  }

  const alias = {
    js: 'JavaScript',
    javascript: 'JavaScript',
    jsx: 'JSX',
    ts: 'TypeScript',
    tsx: 'TSX',
    py: 'Python',
    python: 'Python',
    sh: 'Shell',
    shell: 'Shell',
    bash: 'Bash',
    zsh: 'Zsh',
    plaintext: 'Text',
    text: 'Text',
    txt: 'Text',
    json: 'JSON',
    yml: 'YAML',
    yaml: 'YAML',
    md: 'Markdown',
    markdown: 'Markdown',
    html: 'HTML',
    css: 'CSS',
    scss: 'SCSS',
    sass: 'Sass',
    c: 'C',
    'c++': 'C++',
    cpp: 'C++',
    cxx: 'C++',
    'c#': 'C#',
    csharp: 'C#',
    cs: 'C#',
    java: 'Java',
    go: 'Go',
    rust: 'Rust',
    rs: 'Rust',
    dart: 'Dart',
    kotlin: 'Kotlin',
    swift: 'Swift',
    sql: 'SQL',
    php: 'PHP',
    ruby: 'Ruby',
    rb: 'Ruby',
  } as const;

  if (lang in alias) {
    return alias[lang as keyof typeof alias];
  }

  if (lang) {
    return lang.replace(/\b\w+/g, word => word.toUpperCase());
  }

  return 'Text';
}

const setupCopyButtons = () => {
  const article = document.querySelector('#post-article');
  const icons = document.querySelector<HTMLTemplateElement>('#code-copy-icons')?.content;
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!article || !icons || !status) return;
  const labels =
    document.documentElement.lang === 'th'
      ? { copy: 'คัดลอกโค้ด', copied: 'คัดลอกโค้ดแล้ว', error: 'คัดลอกโค้ดไม่สำเร็จ' }
      : { copy: 'Copy code to clipboard', copied: 'Code copied', error: 'Could not copy code' };
  const blocks = article.querySelectorAll('pre > code');
  blocks.forEach(code => {
    if (!(code instanceof HTMLElement)) {
      return;
    }

    const pre = code.parentElement;
    if (!pre || pre.classList.contains('has-copy')) return;
    pre.classList.add('has-copy');
    if (!pre.hasAttribute('tabindex')) {
      pre.setAttribute('tabindex', '0');
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = buttonVariants({
      variant: 'subtle',
      size: 'sm',
      className: 'code-copy-button',
    });
    btn.dataset['singleChild'] = 'true';
    btn.ariaLabel = labels.copy;
    function showIcon(state: keyof typeof labels) {
      const icon = icons?.querySelector(`[data-icon="${state}"]`);
      if (icon) btn.replaceChildren(icon.cloneNode(true));
      btn.title = labels[state];
      btn.dataset['state'] = state;
    }
    showIcon('copy');
    let reset: number | undefined;
    btn.addEventListener('click', async event => {
      btn.toggleAttribute('data-motion', event.detail > 0);
      window.clearTimeout(reset);
      status.textContent = '';
      let state: 'copied' | 'error';
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        state = 'copied';
      } catch {
        state = 'error';
      }
      showIcon(state);
      status.textContent = labels[state];
      reset = window.setTimeout(() => {
        showIcon('copy');
      }, 1500);
    });
    pre.appendChild(btn);

    // Add language badge
    if (!pre.classList.contains('has-lang')) {
      pre.classList.add('has-lang');
      const langLabel = detectLanguage(pre, code);
      const badge = document.createElement('span');
      badge.className = badgeVariants({ className: 'code-lang-badge uppercase' });
      badge.textContent = langLabel;
      pre.appendChild(badge);
    }
  });
};

// Improve loading behavior for article images from Markdown
const improveImages = () => {
  const imgs = document.querySelectorAll('article img');
  imgs.forEach(img => {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    if (!img.hasAttribute('fetchpriority')) img.setAttribute('fetchpriority', 'low');
  });
};

function readReaderPaneState(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function writeReaderPaneState(storageKey: string, isOpen: boolean) {
  try {
    window.localStorage.setItem(storageKey, isOpen ? 'true' : 'false');
  } catch {
    // Storage can be unavailable in strict privacy contexts.
  }
}

const setupReaderPane = () => {
  const pane = document.querySelector<HTMLDetailsElement>('[data-reader-pane]');
  if (!pane) return;

  // Keep the desktop preference separate so opening the rail never expands a long inline list.
  const wide = window.matchMedia('(min-width: 101rem)');
  const storageKey = () => (wide.matches ? 'blog-reader-pane-open' : 'blog-reader-inline-open');
  const restore = () => {
    const preference = readReaderPaneState(storageKey());
    pane.open = preference === null ? wide.matches : preference === 'true';
  };
  restore();
  wide.addEventListener('change', restore);
  pane.addEventListener('toggle', () => {
    writeReaderPaneState(storageKey(), pane.open);
  });
};

const onReady = () => {
  document.querySelectorAll('.article-body table').forEach(table => {
    if (table.parentElement?.classList.contains('table-scroll')) return;
    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    table.before(scroll);
    scroll.append(table);
  });
  setupCopyButtons();
  improveImages();
  setupReaderPane();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onReady);
} else {
  onReady();
}
