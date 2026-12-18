'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { hackathonConfig } from '@/config/hackathonConfig';
import { Brand } from './Brand';

const links = [['top', 'Overview'], ['tracks', 'Tracks'], ['timeline', 'Timeline'], ['faq', 'FAQ']] as const;

export function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<string>('top');
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    const update = () => {
      const current = sections.filter((s) => s && s.getBoundingClientRect().top <= window.innerHeight * 0.35);
      setActive(current.at(-1)?.id ?? 'top');
    };
    const dismiss = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setExpanded(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && toggle.current?.getAttribute('aria-expanded') === 'true') {
        setExpanded(false);
        toggle.current.focus();
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  return (
    <>
      <a className="skip" href="#main-content">Skip to content</a>
      <header ref={header} className="site-header" onClick={e => {
        if ((e.target as Element).closest('a')) setExpanded(false);
      }}>
        <div className="wrap head">
          <Brand />
          <div className="head-actions">
            <a href={hackathonConfig.registration.isOpen ? '#register' : '#notify'} className="btn red small">
              {hackathonConfig.registration.isOpen ? 'Register team' : 'Get updates'}
            </a>
            <button ref={toggle} type="button" className="mobile-menu" aria-expanded={expanded}
              aria-label={expanded ? 'Close navigation' : 'Open navigation'} aria-controls="nav"
              onClick={() => setExpanded(open => !open)}>
              {expanded ? <X aria-hidden /> : <Menu aria-hidden />}
            </button>
          </div>
          <nav id="nav" aria-label="Primary" className={expanded ? 'on' : ''}>
            {links.map(([id, name]) => (
              <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
