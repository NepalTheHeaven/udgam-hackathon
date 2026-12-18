import { hackathonConfig, isTba } from '@/config/hackathonConfig';

export function Prizes() {
  const { prizes } = hackathonConfig;
  const tba = isTba(prizes.status);
  const [grandTier, ...otherTiers] = prizes.tiers;

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="border-b border-[var(--color-rule)] pb-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <span className="text-sm font-medium text-[var(--color-muted)]">
              {tba ? 'Prize pool status: TBA' : 'Official awards'}
            </span>
            <span className="font-tabular text-sm font-medium text-[var(--color-ink-2)]">
              {prizes.tiers.length} award tiers
            </span>
          </div>

          <h2
            id="prizes-heading"
            style={{ overflowWrap: 'break-word' }}
            className="font-display mt-8 mb-5 text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.02] text-[var(--color-ink)]"
          >
            {prizes.totalPoolLabel}
          </h2>

          <p className="max-w-[65ch] text-base leading-relaxed text-[var(--color-ink-2)] sm:text-lg">
            {prizes.note}
          </p>
        </div>

        {/* Asymmetric Hairline Ledger: Grand Winner Well + 4 Tier Rows */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {grandTier ? (
            <article className="border-t-4 border-[var(--color-ink)] border-x border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 sm:p-8 lg:col-span-5">
              <p className="font-tabular text-sm font-medium text-[var(--color-accent-text)]">
                01 Grand winner
              </p>
              <h3 className="font-display mt-6 mb-2 text-3xl leading-[1.04] text-[var(--color-ink)] sm:text-4xl">
                {grandTier.title}
              </h3>
              <p className="font-tabular inline-block border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-1.5 text-sm font-semibold text-[var(--color-ink)]">
                {grandTier.rewardLabel}
              </p>

              <ul className="mt-6 space-y-3 border-t border-[var(--color-rule)] pt-5 text-sm leading-relaxed text-[var(--color-ink-2)]">
                {grandTier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--color-accent-text)]"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </article>
          ) : null}

          <div className="min-w-0 lg:col-span-7">
            <div className="border-t border-[var(--color-rule)]">
              {otherTiers.map((tier, idx) => (
                <article
                  key={tier.id}
                  className="grid grid-cols-1 gap-3 border-b border-[var(--color-rule)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <div className="font-display font-tabular text-2xl leading-none text-[var(--color-muted)] sm:col-span-2">
                    0{idx + 2}
                  </div>
                  <div className="min-w-0 sm:col-span-6">
                    <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                      {tier.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
                      {tier.perks.join('. ')}
                    </p>
                  </div>
                  <div className="font-tabular text-sm font-semibold text-[var(--color-ink)] sm:col-span-4 sm:text-right">
                    {tier.rewardLabel}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Prizes;
