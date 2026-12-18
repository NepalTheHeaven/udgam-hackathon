'use client';

import { useRef, useSyncExternalStore } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

const emptySubscribe = () => () => {};
import { clsx } from 'clsx';
import { hackathonConfig, type TimelineStageStatus } from '@/config/hackathonConfig';

function getStageStatusText(status: TimelineStageStatus) {
  switch (status) {
    case 'OPEN':
      return 'Live now';
    case 'TBA':
      return 'TBA';
    case 'UPCOMING':
    default:
      return 'Upcoming';
  }
}

export function Timeline() {
  const { timeline } = hackathonConfig;
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const railRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isReduced = mounted && Boolean(shouldReduceMotion);

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 75%', 'end 65%'],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <h2
              id="timeline-heading"
              style={{ overflowWrap: 'break-word' }}
              className="font-display mt-8 mb-4 text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] text-[var(--color-ink)]"
            >
              ROADMAP TO DEMO DAY
            </h2>
          </div>
          <p className="max-w-[52ch] text-base leading-relaxed text-[var(--color-ink-2)] lg:col-span-5">
            Six milestones carry squads from early roster registration to the final pitch stage in
            Chitwan.
          </p>
        </div>

        {/* Scroll-linked Vertical Progress Rail + Stage Rows */}
        <div ref={railRef} className="relative mt-12 pl-6 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 top-0 w-0.5 bg-[var(--color-rule)]"
          />

          {isReduced ? (
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 h-1/6 w-0.5 bg-[var(--color-accent)]"
            />
          ) : (
            <motion.div
              aria-hidden="true"
              style={{ scaleY, transformOrigin: 'top' }}
              className="absolute inset-y-0 left-0 w-0.5 bg-[var(--color-accent)] motion-reduce:hidden"
            />
          )}

          <ol className="border-t border-[var(--color-rule)]">
            {timeline.map((stage) => {
              const isOpen = stage.status === 'OPEN';
              const isTbaStage = stage.status === 'TBA';

              return (
                <li
                  key={stage.id}
                  className="grid grid-cols-1 gap-3 border-b border-[var(--color-rule)] py-7 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="flex items-baseline gap-4 md:col-span-2">
                    <span className="font-display font-tabular text-3xl leading-none text-[var(--color-muted)]">
                      {stage.stepNumber}
                    </span>
                    <span
                      className={clsx(
                        'text-xs font-medium',
                        isOpen && 'text-[var(--color-accent-text)]',
                        isTbaStage && 'text-[var(--color-ink)]',
                        !isOpen && !isTbaStage && 'text-[var(--color-muted)]',
                      )}
                    >
                      {getStageStatusText(stage.status)}
                    </span>
                  </div>

                  <div className="min-w-0 md:col-span-4">
                    <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                      {stage.title}
                    </h3>
                  </div>

                  <p className="max-w-[56ch] text-sm leading-relaxed text-[var(--color-ink-2)] sm:text-base md:col-span-4">
                    {stage.description}
                  </p>

                  <div className="font-tabular text-sm font-medium text-[var(--color-ink)] md:col-span-2 md:text-right">
                    {stage.dateLabel}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Timeline;
