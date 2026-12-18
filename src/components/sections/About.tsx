'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { hackathonConfig } from '@/config/hackathonConfig';

const CLAUSES = [
  {
    code: '01',
    title: 'NATIONAL STAGE IN CHITWAN',
    body: 'Teams travel from campuses across Nepal to prototype and demo together at Birendra Multiple Campus.',
  },
  {
    code: '02',
    title: 'WORKING SOFTWARE FIRST',
    body: 'Judges weigh shipped code, engineering clarity, and practical regional utility ahead of slide decks.',
  },
  {
    code: '03',
    title: 'ORGANIZED BY BIRENDRA IT CLUB',
    body: 'Student organizers run mentor office hours, logistics, and campus outreach directly from Chitwan.',
  },
  {
    code: '04',
    title: 'EARLY SQUAD LOCK-IN',
    body: 'Groups of 2 to 4 builders reserve their roster today and select a track once the 6 prompts publish.',
  },
] as const;

const MARQUEE_PHRASES = [
  'UDGAM NATIONAL LEVEL HACKATHON',
  'BIRENDRA IT CLUB',
  'BIRENDRA MULTIPLE CAMPUS',
  'CHITWAN NEPAL',
  '2 TO 4 BUILDERS PER SQUAD',
  'EARLY REGISTRATION OPEN',
] as const;

export function About() {
  const { event, registration } = hackathonConfig;
  const [marqueePaused, setMarqueePaused] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left 5 Cols: Pull-quote & Story */}
          <div className="min-w-0 lg:col-span-5">
            <h2
              id="about-heading"
              style={{ overflowWrap: 'break-word' }}
              className="font-display mt-8 mb-5 text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] text-[var(--color-ink)]"
            >
              ORIGIN OF UDGAM
            </h2>

            <p className="max-w-[58ch] text-base leading-relaxed text-[var(--color-ink-2)] sm:text-lg">
              Udgam means emergence. Hosted by {event.organizer} at {event.institution} in{' '}
              {event.locationShort}, this national sprint brings Nepal&apos;s student engineers and
              designers together to ship working products under tight deadlines.
            </p>

            <div className="mt-8 border-t-4 border-[var(--color-ink)] bg-[var(--color-paper-2)] p-6">
              <p className="text-sm font-medium text-[var(--color-muted)]">Early entry rule</p>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                Teams of{' '}
                <span className="font-tabular font-semibold text-[var(--color-ink)]">
                  {registration.minTeamSize} to {registration.maxTeamSize} members
                </span>{' '}
                can register before the theme, 6 problem tracks, and exact Chitwan hall are
                published.
              </p>
            </div>
          </div>

          {/* Right 7 Cols: Manifesto Record */}
          <div className="min-w-0 lg:col-span-7">
            <ol className="border-t-4 border-[var(--color-ink)]">
              {CLAUSES.map((clause) => (
                <li
                  key={clause.code}
                  className="grid grid-cols-1 gap-3 border-b border-[var(--color-rule)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <span className="font-display font-tabular text-3xl leading-none text-[var(--color-muted)] sm:col-span-2 sm:text-4xl">
                    {clause.code}
                  </span>
                  <div className="min-w-0 sm:col-span-10">
                    <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                      {clause.title}
                    </h3>
                    <p className="mt-2 max-w-[58ch] text-base leading-relaxed text-[var(--color-ink-2)]">
                      {clause.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Kinetic Anton Marquee with Accessible Pause Control */}
      <div
        data-paused={marqueePaused ? 'true' : 'false'}
        className="manifesto-marquee relative flex items-center border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]"
      >
        <div className="min-w-0 flex-1 overflow-hidden py-4">
          <div className="manifesto-marquee-track items-center gap-8">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 ? 'true' : undefined}
                className="flex shrink-0 items-center gap-8 pr-8"
              >
                {MARQUEE_PHRASES.map((phrase) => (
                  <span
                    key={`${dup}-${phrase}`}
                    className="font-display whitespace-nowrap text-xl leading-none text-[var(--color-ink)] sm:text-2xl"
                  >
                    {phrase}
                    <span
                      aria-hidden="true"
                      className="ml-8 inline-block text-[var(--color-accent-text)]"
                    >
                      /
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMarqueePaused((prev) => !prev)}
          aria-label={marqueePaused ? 'Resume ticker' : 'Pause ticker'}
          className="btn-press inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center border-l border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 text-xs font-medium whitespace-nowrap text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
        >
          {marqueePaused ? (
            <>
              <Play className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}

export default About;
