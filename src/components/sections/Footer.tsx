import { hackathonConfig, isTba } from '@/config/hackathonConfig';

const FOOTER_LINKS = [
  { href: '#about', label: 'Origin' },
  { href: '#theme', label: 'Theme' },
  { href: '#venue', label: 'Venue' },
  { href: '#tracks', label: 'Tracks' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#prizes', label: 'Prizes' },
  { href: '#sponsors', label: 'Sponsors' },
  { href: '#register', label: 'Register' },
  { href: '#notify', label: 'Notify me' },
  { href: '#faq', label: 'FAQ' },
] as const;

export function Footer() {
  const { event, venue, theme, dates } = hackathonConfig;
  const revealStatus =
    isTba(theme.status) || isTba(venue.status) || isTba(dates.status)
      ? 'Theme, tracks, and venue reveal pending'
      : 'All core event briefs published';

  return (
    <footer className="border-t-4 border-[var(--color-ink)] bg-[var(--color-paper-2)]">
      <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Colophon */}
          <div className="min-w-0 lg:col-span-5">
            <a href="#top" className="inline-block">
              <span className="font-display text-5xl leading-none text-[var(--color-ink)] sm:text-6xl">
                {event.shortName}
              </span>
            </a>

            <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[var(--color-ink-2)]">
              {event.name}, organized by {event.organizer} at {event.institution} in{' '}
              {event.locationShort}.
            </p>

            <p className="mt-3 text-sm text-[var(--color-muted)]">{venue.displayLabel}</p>
          </div>

          {/* Sections */}
          <div className="lg:col-span-4">
            <p className="text-sm font-semibold text-[var(--color-ink)]">Sections</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-block py-0.5 text-[var(--color-ink-2)] underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-150 hover:text-[var(--color-ink)] hover:decoration-[var(--color-accent-text)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3">
            <p className="text-sm font-semibold text-[var(--color-ink)]">Organizers</p>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <a
                href={event.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-[var(--color-ink)] underline decoration-[var(--color-rule)] underline-offset-4 transition-[color,text-decoration-color] duration-150 hover:text-[var(--color-accent-text)] hover:decoration-[var(--color-accent-text)]"
              >
                Instagram {event.instagramHandle}
              </a>

              <a
                href={`mailto:${event.email}`}
                className="inline-flex min-h-11 items-center text-[var(--color-ink)] underline decoration-[var(--color-rule)] underline-offset-4 transition-[color,text-decoration-color] duration-150 hover:text-[var(--color-accent-text)] hover:decoration-[var(--color-accent-text)]"
              >
                {event.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--color-rule)] pt-6 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            {event.name}, {event.organizer}, {event.institution}, {event.locationShort}.
          </p>
          <p>{revealStatus}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
