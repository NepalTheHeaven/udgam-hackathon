'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { HairlineStage } from '@/components/hairline/HairlineStage';
import {
  SPRINT_TRACK_STOPS,
  sprintTracks,
} from '@/components/hairline/figures/sprintTracks';
import {
  hackathonConfig,
  hasAnnouncedTracks,
  type HackathonTrack,
  type TrackIconName,
} from '@/config/hackathonConfig';

const ICON_MAP: Record<TrackIconName, LucideIcon> = {
  Sparkles,
  Cpu,
  Globe,
  ShieldCheck,
  Layers,
  Compass,
};

interface TrackCellProps {
  track: HackathonTrack;
  index: number;
  isHighlighted: boolean;
  onActivate: (index: number) => void;
  onDeactivate: () => void;
  className?: string;
}

function TrackCell({
  track,
  index,
  isHighlighted,
  onActivate,
  onDeactivate,
  className = '',
}: TrackCellProps) {
  const Icon = ICON_MAP[track.iconName];

  return (
    <article
      tabIndex={0}
      onMouseEnter={() => onActivate(index)}
      onMouseLeave={onDeactivate}
      onFocus={() => onActivate(index)}
      onBlur={onDeactivate}
      className={`flex min-w-0 flex-col justify-between p-6 sm:p-8 transition-[background-color,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] focus-visible:outline-offset-[-2px] ${
        isHighlighted
          ? 'bg-[var(--color-paper-2)]'
          : 'bg-[var(--color-paper)]'
      } ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-semibold tabular-nums text-[var(--color-ink-2)]">
            Track {track.code}
          </span>

          <span className="text-xs font-medium text-[var(--color-muted)]">
            {track.status === 'TBA' ? 'TBA' : 'Announced'}
          </span>
        </div>

        <h3 className="font-display mt-6 mb-2 flex min-w-0 items-center gap-2.5 break-words text-2xl leading-[1.04] text-[var(--color-ink)] text-balance sm:text-3xl">
          <Icon
            className={`h-5 w-5 shrink-0 ${
              isHighlighted
                ? 'text-[var(--color-accent-text)]'
                : 'text-[var(--color-ink-2)]'
            }`}
            aria-hidden="true"
          />
          <span>{track.title}</span>
        </h3>

        <p className="mt-3 text-base font-medium leading-snug text-[var(--color-ink)]">
          {track.shortTeaser}
        </p>

        <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
          {track.description}
        </p>
      </div>

      <div className="mt-6 border-t border-[var(--color-rule)] pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className="font-medium text-[var(--color-muted)]">
            Prompt brief
          </span>
          <span className="font-medium text-[var(--color-ink-2)]">
            {track.problemStatements[0] ?? 'Revealing soon'}
          </span>
        </div>
      </div>
    </article>
  );
}

export function TracksGrid() {
  const { tracks } = hackathonConfig;
  const anyAnnounced = hasAnnouncedTracks();
  const [activeTrackIndex, setActiveTrackIndex] = useState<number | null>(null);

  const [track01, track02, track03, track04, track05, track06] = tracks;

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-[var(--color-rule)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <h2
              id="tracks-heading"
              className="font-display min-w-0 break-words text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] text-[var(--color-ink)] text-balance"
            >
              Problem Tracks
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[var(--color-ink-2)]">
              {anyAnnounced
                ? 'Choose a challenge domain that fits your team and ship a working prototype before final pitch.'
                : 'Six modular challenge domains are being prepared with mentors. Pre-register under Decide Later / TBA and select your track once published.'}
            </p>
          </div>

          <Link
            href="#notify"
            className="btn-press inline-flex min-h-12 shrink-0 items-center self-start whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-6 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] md:self-auto"
          >
            Get track reveal alerts
          </Link>
        </div>

        {/* Row 1: Featured Track 01 + Interactive Sprint Tracks Hairline Bench */}
        <div className="grid grid-cols-1 border-b border-[var(--color-rule)] lg:grid-cols-12">
          {track01 ? (
            <TrackCell
              track={track01}
              index={0}
              isHighlighted={activeTrackIndex === 0}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="border-b border-[var(--color-rule)] lg:col-span-7 lg:border-b-0 lg:border-r"
            />
          ) : null}

          <div className="bg-[var(--color-paper-2)] p-6 sm:p-8 lg:col-span-5">
            <HairlineStage
              figure={sprintTracks}
              plateVar="var(--color-paper-2)"
              caption="Sprint tracks"
              stopPoints={SPRINT_TRACK_STOPS}
              externalStopIndex={activeTrackIndex}
            />
          </div>
        </div>

        {/* Row 2: Asymmetric 5 / 7 split */}
        <div className="grid grid-cols-1 border-b border-[var(--color-rule)] lg:grid-cols-12">
          {track02 ? (
            <TrackCell
              track={track02}
              index={1}
              isHighlighted={activeTrackIndex === 1}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="border-b border-[var(--color-rule)] lg:col-span-5 lg:border-b-0 lg:border-r"
            />
          ) : null}

          {track03 ? (
            <TrackCell
              track={track03}
              index={2}
              isHighlighted={activeTrackIndex === 2}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="lg:col-span-7"
            />
          ) : null}
        </div>

        {/* Row 3: 4 / 4 / 4 triad */}
        <div className="grid grid-cols-1 border-b border-[var(--color-rule)] lg:grid-cols-12">
          {track04 ? (
            <TrackCell
              track={track04}
              index={3}
              isHighlighted={activeTrackIndex === 3}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="border-b border-[var(--color-rule)] lg:col-span-4 lg:border-b-0 lg:border-r"
            />
          ) : null}

          {track05 ? (
            <TrackCell
              track={track05}
              index={4}
              isHighlighted={activeTrackIndex === 4}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="border-b border-[var(--color-rule)] lg:col-span-4 lg:border-b-0 lg:border-r"
            />
          ) : null}

          {track06 ? (
            <TrackCell
              track={track06}
              index={5}
              isHighlighted={activeTrackIndex === 5}
              onActivate={setActiveTrackIndex}
              onDeactivate={() => setActiveTrackIndex(null)}
              className="lg:col-span-4"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default TracksGrid;
