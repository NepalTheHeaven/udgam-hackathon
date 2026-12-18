'use client';

import {
  getAnnouncedTracks,
  hackathonConfig,
  hasAnnouncedTracks,
} from '@/config/hackathonConfig';
import HeroMonument from '@/components/hairline/HeroMonument';

export function Hero() {
  const { event, venue, dates, tracks, registration } = hackathonConfig;
  const announcedTracks = getAnnouncedTracks();
  const tracksSummary = hasAnnouncedTracks()
    ? `${announcedTracks.length} of ${tracks.length} announced`
    : `${tracks.length} tracks revealing soon`;

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="hero border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
    >
      <div className="mx-auto flex min-h-[calc(100svh-4.75rem)] max-w-[1360px] flex-col justify-between px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Cols 1-7: Monumental Manifesto Lockup */}
          <div className="min-w-0 lg:col-span-7">
            <h1
              id="hero-heading"
              style={{ overflowWrap: 'break-word' }}
              className="display-lockup display-wipe font-display min-w-0 text-[clamp(2.85rem,8.2vw,7.25rem)] text-[var(--color-ink)]"
            >
              <span>{event.shortName}</span>
              <span className="text-[var(--color-accent-text)]">NATIONAL</span>
              <span>HACKATHON</span>
            </h1>

            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-[var(--color-ink-2)] sm:text-xl">
              {event.organizer} convenes student builders in {event.locationShort} at{' '}
              {event.institution}.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#register"
                className="btn-press inline-flex min-h-12 items-center justify-center whitespace-nowrap bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-deep)] sm:text-base"
              >
                Register your team
              </a>

              <a
                href="#notify"
                className="btn-press inline-flex min-h-12 items-center justify-center whitespace-nowrap border border-[var(--color-ink-2)] bg-transparent px-6 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] sm:text-base"
              >
                Get reveal alerts
              </a>
            </div>
          </div>

          {/* Cols 8-12: Hairline Monument Visual */}
          <div className="min-w-0 lg:col-span-5">
            <HeroMonument />
          </div>
        </div>

        {/* Quiet Bottom Hairline Ledger */}
        <dl className="mt-10 grid grid-cols-1 border-t border-[var(--color-rule)] pt-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="border-b border-[var(--color-rule)] py-3 sm:border-b-0 sm:py-0">
            <dt className="text-xs font-medium text-[var(--color-muted)]">Venue</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--color-ink)]">
              {venue.displayLabel}
            </dd>
          </div>

          <div className="border-b border-[var(--color-rule)] py-3 sm:border-b-0 sm:py-0 lg:border-l lg:border-[var(--color-rule)] lg:pl-6">
            <dt className="text-xs font-medium text-[var(--color-muted)]">Schedule</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--color-ink)]">
              {dates.displayLabel}
            </dd>
          </div>

          <div className="border-b border-[var(--color-rule)] py-3 sm:border-b-0 sm:py-0 lg:border-l lg:border-[var(--color-rule)] lg:pl-6">
            <dt className="text-xs font-medium text-[var(--color-muted)]">Squad size</dt>
            <dd className="font-tabular mt-1 text-sm font-medium text-[var(--color-ink)]">
              {registration.minTeamSize} to {registration.maxTeamSize} builders
            </dd>
          </div>

          <div className="py-3 sm:py-0 lg:border-l lg:border-[var(--color-rule)] lg:pl-6">
            <dt className="text-xs font-medium text-[var(--color-muted)]">Tracks</dt>
            <dd className="font-tabular mt-1 text-sm font-medium text-[var(--color-ink)]">
              {tracksSummary}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default Hero;
