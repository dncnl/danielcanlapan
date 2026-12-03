import { useEffect, useState } from 'react';
import { NAV_SECTIONS, SITE } from '../data/site';
import { Icon, type IconName } from './Icon';

/** A familiar Material symbol beside each section label. */
const SECTION_ICONS: Record<(typeof NAV_SECTIONS)[number]['id'], IconName> = {
  projects: 'work',
  skills: 'code',
  about: 'person',
  contact: 'mail',
};

type Theme = 'light' | 'dark';
const THEME_KEY = 'dncnl-theme';

/** Light is the default; the choice is remembered. index.html applies it before first paint. */
function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>('light');
  useEffect(() => {
    // Sync React with the attribute the inline script in index.html already applied.
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  }, []);
  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage blocked: the theme still applies for this visit */
    }
  };
  return [theme, toggle];
}

/** Which section is under the nav right now, for the current-page marker. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const sections = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => el !== null);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = 120; // just below the sticky nav
      let current: string | null = null;
      for (const el of sections) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

export function Nav() {
  const [theme, toggleTheme] = useTheme();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nav">
      <div className="wrap nav-row">
        <a className="nav-name" href="#top">
          {SITE.name}
        </a>
        <nav className="nav-links" aria-label="Sections">
          {NAV_SECTIONS.map((s) => (
            <a key={s.id} className="nav-link" href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
              <Icon name={SECTION_ICONS[s.id]} />
              {s.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn nav-theme" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <a className="btn btn-sm btn-quiet nav-resume" href={SITE.resume} download>
            <Icon name="download" />
            Resume
          </a>
          <a className="btn btn-sm btn-solid nav-contact" href="#contact">
            <Icon name="mail" />
            Contact
          </a>
          <button className="icon-btn nav-menu" type="button" aria-label="Menu" aria-expanded={open} aria-controls="nav-panel" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
        {open && (
          <nav id="nav-panel" className="nav-panel" aria-label="Sections">
            {NAV_SECTIONS.map((s) => (
              <a key={s.id} className="nav-link" href={`#${s.id}`} onClick={() => setOpen(false)}>
                <Icon name={SECTION_ICONS[s.id]} />
                {s.label}
              </a>
            ))}
            <button className="nav-link nav-panel-theme" type="button" onClick={toggleTheme}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} /> {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>
            <a className="btn btn-quiet" href={SITE.resume} download>
              <Icon name="download" />
              Resume
            </a>
            <a className="btn btn-solid nav-panel-email" href={`mailto:${SITE.email}`}>
              <Icon name="mail" />
              Email me
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
