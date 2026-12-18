'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import { hackathonConfig } from '@/config/hackathonConfig';

interface NavItem {
  id: string;
  href: string;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', href: '#about', label: 'Origin' },
  { id: 'theme', href: '#theme', label: 'Theme' },
  { id: 'tracks', href: '#tracks', label: 'Tracks' },
  { id: 'timeline', href: '#timeline', label: 'Timeline' },
  { id: 'prizes', href: '#prizes', label: 'Prizes' },
  { id: 'faq', href: '#faq', label: 'FAQ' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: [0.1, 0.35],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true;
      const frame = requestAnimationFrame(() => {
        firstMobileLinkRef.current?.focus();
      });

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setMobileOpen(false);
        }
      };

      document.addEventListener('keydown', onKeyDown);
      return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener('keydown', onKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[var(--color-accent)] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[var(--color-accent-ink)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 w-full border-b border-[var(--color-rule)] border-t-4 border-t-[var(--color-ink)] bg-[var(--color-paper)]">
        <div className="mx-auto flex h-[4.5rem] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="inline-flex shrink-0 items-baseline gap-3 py-1"
          >
            <span className="font-display text-3xl leading-none text-[var(--color-ink)]">
              {hackathonConfig.event.shortName}
            </span>
            <span className="hidden text-sm font-medium text-[var(--color-muted)] sm:inline">
              {hackathonConfig.event.organizer}
            </span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-3 lg:gap-6">
            <ul className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'location' : undefined}
                      className={clsx(
                        'inline-flex min-h-12 items-center whitespace-nowrap px-3 text-sm font-medium transition-[color] duration-150',
                        isActive
                          ? 'text-[var(--color-ink)] underline decoration-[var(--color-accent-text)] decoration-2 underline-offset-8'
                          : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]',
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            <a
              href="#register"
              className="btn-press hidden min-h-12 shrink-0 items-center justify-center whitespace-nowrap bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-deep)] sm:inline-flex"
            >
              Register team
            </a>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="btn-press inline-flex min-h-12 min-w-12 items-center justify-center border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)] hover:border-[var(--color-ink-2)] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </nav>
        </div>

        <div
          className={clsx(
            'lg:hidden',
            mobileOpen ? 'pointer-events-auto' : 'pointer-events-none',
          )}
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className={clsx(
              'fixed inset-x-0 top-[4.75rem] bottom-0 z-30 bg-[var(--color-paper)]/85 transition-opacity duration-200',
              mobileOpen ? 'opacity-100' : 'opacity-0',
            )}
          />

          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            aria-hidden={!mobileOpen}
            style={{
              transitionTimingFunction: 'var(--ease-drawer)',
            }}
            className={clsx(
              'absolute inset-x-0 top-full z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 pb-6 pt-3 transition-[transform,opacity] duration-[220ms] motion-reduce:transition-[opacity] motion-reduce:duration-150',
              mobileOpen
                ? 'visible translate-y-0 opacity-100'
                : 'invisible -translate-y-2 opacity-0 motion-reduce:translate-y-0',
            )}
          >
            <ul className="divide-y divide-[var(--color-rule)]">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      ref={idx === 0 ? firstMobileLinkRef : undefined}
                      href={item.href}
                      tabIndex={mobileOpen ? 0 : -1}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={clsx(
                        'flex min-h-12 items-center justify-between py-2 text-base font-medium transition-[color] duration-150',
                        isActive
                          ? 'text-[var(--color-accent-text)]'
                          : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]',
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive ? (
                        <span className="text-xs font-medium text-[var(--color-accent-text)]">
                          Current
                        </span>
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex flex-col gap-3 border-t border-[var(--color-rule)] pt-5">
              <a
                href="#register"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="btn-press flex min-h-12 w-full items-center justify-center whitespace-nowrap bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-deep)]"
              >
                Register team
              </a>
              <a
                href="#notify"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="btn-press flex min-h-12 w-full items-center justify-center whitespace-nowrap border border-[var(--color-ink-2)] bg-transparent px-5 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
              >
                Get reveal alerts
              </a>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
