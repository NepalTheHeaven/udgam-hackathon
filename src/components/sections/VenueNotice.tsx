import Link from 'next/link';
import { Bell, ExternalLink } from 'lucide-react';
import { hackathonConfig } from '@/config/hackathonConfig';

export function VenueNotice() {
  const { venue, dates, event } = hackathonConfig;

  const particulars: Array<{ label: string; value: string }> = [
    {
      label: 'Host institution',
      value: `${venue.campus}, ${venue.city}, ${venue.country}`,
    },
    {
      label: 'Organizer',
      value: `${event.organizer} (${event.instagramHandle})`,
    },
    {
      label: 'Venue status',
      value: `${venue.venueName} (${venue.status})`,
    },
    {
      label: 'Reporting address',
      value: venue.address,
    },
    {
      label: 'Schedule status',
      value: `${dates.displayLabel} (${dates.status})`,
    },
    {
      label: 'Registration window',
      value: dates.registrationWindow,
    },
    {
      label: 'Sprint format',
      value: dates.durationLabel,
    },
    {
      label: 'Official timezone',
      value: dates.timezone,
    },
  ];

  return (
    <section
      id="venue"
      aria-labelledby="venue-heading"
      className="py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="border-t-4 border-[var(--color-ink)] pt-8">
          <div className="grid grid-cols-1 items-end gap-8 border-b border-[var(--color-rule)] pb-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <h2
                id="venue-heading"
                className="font-display min-w-0 break-words text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] text-[var(--color-ink)] text-balance"
              >
                {venue.displayLabel}
              </h2>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-ink-2)]">
                {venue.logisticsNote}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
              {venue.mapUrl ? (
                <a
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-none bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-accent-ink)] transition-[background-color,transform] duration-150 hover:bg-[var(--color-accent-deep)]"
                >
                  <span>Open venue map</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="#notify"
                  className="btn-press inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-6 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
                >
                  <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Get venue alerts</span>
                </Link>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10">
            {particulars.map((item) => (
              <div
                key={item.label}
                className="flex flex-col justify-between gap-1.5 border-b border-[var(--color-rule)] py-5 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <dt className="shrink-0 text-sm font-medium text-[var(--color-muted)]">
                  {item.label}
                </dt>
                <dd className="text-sm font-medium text-[var(--color-ink)] sm:text-right">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 text-sm text-[var(--color-muted)]">
            Outstation campus coordination and travel queries:{' '}
            <a
              href={`mailto:${event.email}`}
              className="font-medium text-[var(--color-ink)] underline decoration-[var(--color-rule)] underline-offset-4 transition-colors duration-150 hover:decoration-[var(--color-accent-text)]"
            >
              {event.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default VenueNotice;
