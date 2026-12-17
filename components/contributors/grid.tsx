'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { Contributor } from '@/lib/contributors.generated';
import { tierFor, MEDALS } from '@/lib/contributor-tiers';

/**
 * ContributorGrid — an avatar wall: each person is a big tier-ringed avatar with
 * a podium medal (top three), full name, tier, and commit count beneath.
 * Presentational — the live data comes from the parent board.
 */
export function ContributorGrid({ people }: { people: Contributor[] }) {
  const reduce = useReducedMotion();

  const hidden = reduce ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.8, y: 12 };
  const shown = { opacity: 1, scale: 1, y: 0 };

  // Each card animates on its own, so people added by the live refresh after
  // the first paint fade in too instead of staying hidden.
  return (
    <div className="cw-wall">
      {people.map((p, i) => {
        const tier = tierFor(i, p.contributions);
        const medal = i < 3 ? MEDALS[i] : null;
        return (
          <motion.a
            key={p.login}
            href={p.url}
            target="_blank"
            rel="noreferrer"
            initial={hidden}
            whileInView={shown}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : (i % 6) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
            className="cw-person"
            style={{ ['--tier' as string]: tier.color }}
          >
            <span className="cw-ava">
              <img src={p.avatar} alt={p.login} loading="lazy" />
              {medal && (
                <span className="cw-medal" style={{ ['--medal' as string]: medal }}>
                  {i + 1}
                </span>
              )}
            </span>
            <span className="cw-name">@{p.login}</span>
            <span className="cw-tier">
              <i className="cw-glyph" aria-hidden="true">{tier.glyph}</i>
              {tier.label}
            </span>
            <span className="cw-commits">
              {p.contributions.toLocaleString()} commit{p.contributions === 1 ? '' : 's'}
            </span>
          </motion.a>
        );
      })}
    </div>
  );
}
