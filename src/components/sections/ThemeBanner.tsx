'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Bell, Check, Lock, Sparkles } from 'lucide-react';
import { HairlineStage } from '@/components/hairline/HairlineStage';
import { signalVault } from '@/components/hairline/figures/signalVault';
import { hackathonConfig, isTba } from '@/config/hackathonConfig';

type SignalTab = 'theme' | 'venue' | 'dates';

export function ThemeBanner() {
  const { theme, venue, dates } = hackathonConfig;
  const [activeTab, setActiveTab] = useState<SignalTab>('theme');
  const panelId = useId();
  const themeIsTba = isTba(theme.status);

  const tabs: Array<{ id: SignalTab; label: string; status: string }> = [
    { id: 'theme', label: 'Theme', status: theme.status },
    { id: 'venue', label: 'Venue', status: venue.status },
    { id: 'dates', label: 'Dates', status: dates.status },
  ];

  return (
    <section
      id="theme"
      aria-labelledby="theme-heading"
      className="border-y border-[var(--color-rule)] bg-[var(--color-paper-2)] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <HairlineStage
              figure={signalVault}
              plateVar="var(--color-paper-2)"
              caption="Signal vault"
            />
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-6">
              <span className="inline-flex items-center gap-2 border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-ink-2)]">
                {themeIsTba ? (
                  <Lock
                    className="h-3.5 w-3.5 text-[var(--color-accent-text)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Sparkles
                    className="h-3.5 w-3.5 text-[var(--color-accent-text)]"
                    aria-hidden="true"
                  />
                )}
                <span>{theme.revealBadge}</span>
              </span>

              <div
                role="tablist"
                aria-label="Event announcement signals"
                className="flex flex-wrap border border-[var(--color-rule)] bg-[var(--color-paper)]"
              >
                {tabs.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={panelId}
                      onClick={() => setActiveTab(tab.id)}
                      className={`btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-none border-r border-[var(--color-rule)] px-4 text-sm font-semibold last:border-r-0 transition-[background-color,color,transform] duration-150 ${
                        selected
                          ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                          : 'bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-xs font-medium ${
                          selected
                            ? 'text-[var(--color-accent-ink)]'
                            : 'text-[var(--color-muted)]'
                        }`}
                      >
                        {tab.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id={panelId}
              role="tabpanel"
              className="pt-8"
            >
              <h2
                id="theme-heading"
                className="font-display min-w-0 break-words text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] text-[var(--color-ink)] text-balance"
              >
                {activeTab === 'theme'
                  ? theme.title
                  : activeTab === 'venue'
                    ? venue.displayLabel
                    : dates.displayLabel}
              </h2>

              {activeTab === 'theme' ? (
                <div className="mt-5 space-y-6">
                  <p className="max-w-[65ch] text-lg font-medium leading-snug text-[var(--color-ink)]">
                    {theme.subtitle}
                  </p>
                  <p className="max-w-[65ch] text-base leading-relaxed text-[var(--color-ink-2)]">
                    {theme.description}
                  </p>

                  <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                    {theme.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-[var(--color-ink-2)]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-text)]"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-muted)]">
                    {theme.teaserNote}
                  </p>
                </div>
              ) : null}

              {activeTab === 'venue' ? (
                <div className="mt-5 space-y-6">
                  <p className="max-w-[65ch] text-base leading-relaxed text-[var(--color-ink-2)]">
                    {venue.logisticsNote}
                  </p>
                  <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Host campus
                      </dt>
                      <dd className="text-sm font-semibold text-[var(--color-ink)]">
                        {venue.campus}, {venue.city}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Reporting address
                      </dt>
                      <dd className="text-sm text-[var(--color-ink-2)]">
                        {venue.address}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {activeTab === 'dates' ? (
                <div className="mt-5 space-y-6">
                  <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Registration window
                      </dt>
                      <dd className="text-sm font-semibold text-[var(--color-ink)]">
                        {dates.registrationWindow}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Event dates
                      </dt>
                      <dd className="text-sm text-[var(--color-ink-2)]">
                        {dates.eventDates}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Build format
                      </dt>
                      <dd className="text-sm text-[var(--color-ink-2)]">
                        {dates.durationLabel}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                      <dt className="text-sm font-medium text-[var(--color-muted)]">
                        Timezone
                      </dt>
                      <dd className="text-sm tabular-nums text-[var(--color-ink-2)]">
                        {dates.timezone}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {themeIsTba ? (
                  <>
                    <Link
                      href="#notify"
                      className="btn-press inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-none bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-accent-ink)] transition-[background-color,transform] duration-150 hover:bg-[var(--color-accent-deep)]"
                    >
                      <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Notify me on reveal</span>
                    </Link>
                    <Link
                      href="#register"
                      className="btn-press inline-flex min-h-12 items-center whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-6 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
                    >
                      Register team early
                    </Link>
                  </>
                ) : (
                  <Link
                    href="#tracks"
                    className="btn-press inline-flex min-h-12 items-center whitespace-nowrap rounded-none bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-accent-ink)] transition-[background-color,transform] duration-150 hover:bg-[var(--color-accent-deep)]"
                  >
                    Explore official tracks
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ThemeBanner;
