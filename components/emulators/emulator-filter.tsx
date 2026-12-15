'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { PROVIDER_LABEL, PROVIDER_TEXT, PROVIDER_VIVID, type Provider } from '@/components/ui';

export type FilterItem = {
  path: string;
  name: string;
  short: string;
  provider: string;
  providerLabel: string;
  operations: number;
  /** Extra words the filter matches, e.g. the native and portable service names. */
  keywords: string;
};

export type FilterGroup = {
  provider: Provider;
  long: string;
  path: string;
  items: FilterItem[];
};

type Cloud = 'all' | Provider;

/**
 * Grouped, filterable list of emulator pages: a cloud tab row in the site's
 * provider-tab style, plus a text filter. With one group (a single cloud's
 * page) the tabs are hidden.
 */
export function EmulatorFilter({ groups }: { groups: FilterGroup[] }) {
  const [q, setQ] = useState('');
  const [cloud, setCloud] = useState<Cloud>('all');
  const needle = q.trim().toLowerCase();
  const showTabs = groups.length > 1;

  const filtered = useMemo(() => {
    const matches = (i: FilterItem) =>
      !needle || `${i.name} ${i.short} ${i.providerLabel} ${i.keywords}`.toLowerCase().includes(needle);
    return groups
      .filter((g) => cloud === 'all' || g.provider === cloud)
      .map((g) => ({ ...g, items: g.items.filter(matches) }))
      .filter((g) => g.items.length > 0);
  }, [groups, needle, cloud]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const tabs: { id: Cloud; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: total },
    ...groups.map((g) => ({ id: g.provider as Cloud, label: PROVIDER_LABEL[g.provider], count: g.items.length })),
  ];

  return (
    <div>
      <div className="mb-10 overflow-hidden rounded-lg border border-line bg-surface">
        {showTabs && (
          <div role="tablist" aria-label="Cloud" className="flex overflow-x-auto border-b border-line">
            {tabs.map((t) => {
              const selected = t.id === cloud;
              const color = t.id === 'all' ? 'var(--text-1)' : PROVIDER_TEXT[t.id];
              const rail = t.id === 'all' ? 'var(--accent)' : PROVIDER_VIVID[t.id];
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCloud(t.id)}
                  className="shrink-0 px-4 py-2.5 font-mono text-xs tracking-wide transition-colors hover:text-ink"
                  style={{
                    color: selected ? color : 'var(--text-3)',
                    boxShadow: selected ? `inset 0 -2px 0 ${rail}` : undefined,
                  }}
                >
                  {t.label}
                  <span className="ms-1.5 opacity-70">{t.count}</span>
                </button>
              );
            })}
          </div>
        )}
        <label className="relative block">
          <span className="sr-only">Filter services</span>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter services, e.g. SQS, Cosmos DB, Pub/Sub"
            className="u-filter-input w-full bg-transparent py-2.5 pl-10 pr-3 font-mono text-sm text-ink placeholder:text-ink-3"
          />
        </label>
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-ink-3">{`No service matches "${q}".`}</p>
      )}

      {filtered.map((g) => (
        <section key={g.provider} className="mb-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-line pb-2">
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-ink">
              <Link href={g.path} className="hover:text-accent">{g.long}</Link>
            </h2>
            <span className="u-eyebrow">{`${g.items.length} services`}</span>
          </div>
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((i) => (
              <li key={i.path}>
                <Link
                  href={i.path}
                  className="group flex items-baseline justify-between gap-3 rounded px-2 py-1.5 transition-colors hover:bg-raised"
                >
                  <span className="text-[15px] text-ink-2 group-hover:text-ink">{i.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-3">{`${i.operations} ops`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
