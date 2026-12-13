import { Menu, Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { siteCopyEn } from '../../../../src/data/site/copy';
import { navIcons } from '../../../../src/components/header/navIcons';

const links = siteCopyEn.nav.links.filter(link => link.key !== 'home');

function DesktopNavbar({ src }: { src: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = ref.current;
    const host = frame?.parentElement;
    if (!frame || !host) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const scale = Math.min(1, entry.contentRect.width / 1200);
      frame.style.transform = 'scale(' + scale + ')';
      host.style.height = 80 * scale + 'px';
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
    };
  }, []);
  return (
    <div className="navbar-desktop">
      <iframe ref={ref} title="Desktop navbar" src={src} width="1200" height="80" />
    </div>
  );
}

export function NavbarPreview({ dark }: { dark: boolean }) {
  const src = '/preview/navbar/?theme=' + (dark ? 'dark' : 'light');
  const logo = (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <use href="#pete" />
    </svg>
  );
  return (
    <div id="comparison" className="stages navbar-preview">
      <div className="stage current">
        <div className="sample stack">
          <small>Desktop</small>
          <div className="nav spread">
            {logo}
            {links.map(({ key, label }) => (
              <span key={key} className={key === 'blog' ? 'active' : ''}>
                {label}
              </span>
            ))}
            <span className="row">
              <Search />
            </span>
          </div>
          <small>Mobile</small>
          <details open>
            <summary className="nav" aria-label="Mobile menu">
              {logo}
              <strong>petepittawat.dev</strong>
              <Search className="push" />
              <Menu />
              <X />
            </summary>
            <div className="panel menu">
              {links.map(({ key, label }) => {
                const Icon = navIcons[key];
                const active = key === 'blog';
                return (
                  <div key={key} className={'row option ' + (active ? 'active' : '')}>
                    <Icon />
                    {label}
                  </div>
                );
              })}
            </div>
          </details>
        </div>
      </div>

      <div className="stage new">
        <div className="navbar-examples">
          <small>Desktop</small>
          <DesktopNavbar src={src} />
          <small>Mobile</small>
          <iframe title="Mobile navbar" src={src + '&mobile'} width="390" height="400" />
        </div>
      </div>
    </div>
  );
}
