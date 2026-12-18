import { clsx } from 'clsx';
import { hackathonConfig, isTba } from '@/config/hackathonConfig';

export function Sponsors() {
  const { sponsors, event } = hackathonConfig;
  const allTba = isTba(sponsors.status);
  const sponsorMailto = `mailto:${sponsors.prospectusEmail}?subject=${encodeURIComponent(
    `${event.name} Sponsorship Inquiry`,
  )}`;

  return (
    <section
      id="sponsors"
      aria-labelledby="sponsors-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <h2
              id="sponsors-heading"
              style={{ overflowWrap: 'break-word' }}
              className="font-display mt-8 mb-4 text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] text-[var(--color-ink)]"
            >
              {allTba ? 'SPONSORS AND PARTNERS' : 'BACKED BY PARTNERS'}
            </h2>
            <p className="max-w-[60ch] text-base leading-relaxed text-[var(--color-ink-2)]">
              {sponsors.callToAction}
            </p>
          </div>

          <a
            href={sponsorMailto}
            className="btn-press inline-flex min-h-12 shrink-0 items-center justify-center whitespace-nowrap border border-[var(--color-ink-2)] bg-transparent px-6 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
          >
            Become a sponsor
          </a>
        </div>

        {/* Hairline-Ruled Architectural Partner Tiers */}
        <div className="mt-12 border-t-4 border-[var(--color-ink)]">
          {sponsors.tiers.map((tier) => {
            const tierTba = isTba(tier.status) || tier.partners.length === 0;

            return (
              <div
                key={tier.id}
                className="grid grid-cols-1 gap-4 border-b border-[var(--color-rule)] py-7 lg:grid-cols-12 lg:items-start lg:gap-8"
              >
                <div className="lg:col-span-4">
                  <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                    {tier.tierName}
                  </h3>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    {tier.description}
                  </p>
                </div>

                <div className="lg:col-span-8">
                  {tierTba ? (
                    <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-rule)] bg-[var(--color-paper)] px-5 py-4">
                      <p className="text-sm text-[var(--color-ink-2)]">
                        Partner roster is being finalized for this tier.
                      </p>
                      <span className="text-xs font-semibold text-[var(--color-accent-text)]">
                        TBA
                      </span>
                    </div>
                  ) : (
                    <div
                      className={clsx(
                        'grid gap-3',
                        tier.id === 'title'
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
                      )}
                    >
                      {tier.partners.map((partner) => {
                        const content = (
                          <div className="flex min-h-16 items-center justify-between gap-4 border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-3">
                            <div className="flex items-center gap-3">
                              {partner.logoUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={partner.logoUrl}
                                  alt={`${partner.name} logo`}
                                  className="h-9 w-9 object-contain"
                                />
                              ) : (
                                <span className="font-display text-base text-[var(--color-accent-text)]">
                                  {partner.name.slice(0, 2).toUpperCase()}
                                </span>
                              )}
                              <span className="font-display text-lg text-[var(--color-ink)]">
                                {partner.name}
                              </span>
                            </div>
                          </div>
                        );

                        return partner.websiteUrl ? (
                          <a
                            key={partner.name}
                            href={partner.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block transition-colors duration-150 hover:border-[var(--color-ink)]"
                          >
                            {content}
                          </a>
                        ) : (
                          <div key={partner.name}>{content}</div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Sponsors;
