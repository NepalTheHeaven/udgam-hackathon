'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { hackathonConfig } from '@/config/hackathonConfig';

export function FAQ() {
  const { faqs, event } = hackathonConfig;
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left 4 Cols */}
          <div className="min-w-0 lg:col-span-4">
            <h2
              id="faq-heading"
              style={{ overflowWrap: 'break-word' }}
              className="font-display mt-8 mb-4 text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] text-[var(--color-ink)]"
            >
              QUESTIONS AND RULES
            </h2>

            <p className="max-w-[46ch] text-base leading-relaxed text-[var(--color-ink-2)]">
              Key details on eligibility, 2 to 4 builder squads, TBA announcements, and contacting{' '}
              {event.organizer}.
            </p>

            <div className="mt-8 border-t border-[var(--color-rule)] pt-5">
              <p className="text-sm text-[var(--color-muted)]">Organizing desk</p>
              <a
                href={`mailto:${event.email}`}
                className="mt-1.5 inline-block text-sm font-semibold text-[var(--color-ink)] underline decoration-[var(--color-rule)] underline-offset-4 transition-[text-decoration-color,color] duration-150 hover:text-[var(--color-accent-text)] hover:decoration-[var(--color-accent-text)]"
              >
                {event.email}
              </a>
            </div>
          </div>

          {/* Right 8 Cols: Hairline Motion Accordion */}
          <div className="min-w-0 border-t-4 border-[var(--color-ink)] lg:col-span-8">
            {faqs.map((item, idx) => {
              const isOpen = Boolean(openIds[item.id]);
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div key={item.id} className="border-b border-[var(--color-rule)]">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex min-h-12 w-full items-center justify-between gap-4 px-2 py-3.5 text-left transition-[color] duration-150 hover:text-[var(--color-ink)] sm:px-4"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-display font-tabular shrink-0 text-xl leading-none text-[var(--color-muted)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base font-semibold leading-snug text-[var(--color-ink)] sm:text-lg">
                        {item.question}
                      </span>
                    </span>

                    <ChevronDown
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className={clsx(
                        'h-5 w-5 shrink-0 text-[var(--color-ink-2)] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
                        isOpen && 'rotate-180 text-[var(--color-accent-text)]',
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, transform: 'translateY(-4px)' }
                        }
                        animate={{ opacity: 1, transform: 'translateY(0px)' }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, transform: 'translateY(-4px)' }
                        }
                        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                        className="px-2 pb-6 pl-10 sm:px-4 sm:pl-14"
                      >
                        <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)] sm:text-base">
                          {item.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQ;
