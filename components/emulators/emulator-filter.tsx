'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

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

/** Grouped, filterable list of every emulator page. */
export function EmulatorFilter({ groups }: { groups: { label: string; long: string; path: string; items: FilterItem[] }[] }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          items: needle
            ? g.items.filter((i) => `${i.name} ${i.short} ${i.providerLabel} ${i.keywords}`.toLowerCase().includes(needle))
            : g.items,
        }))
        .filter((g) => g.items.length > 0),
    [groups, needle],
  );

  return (
    <div>
      <label className="relative mb-10 block">
        <span className="sr-only">Filter services</span>
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter services, e.g. SQS, Cosmos DB, Pub/Sub"
          className="w-full rounded-lg border border-line bg-surface py-2.5 pl-10 pr-3 font-mono text-sm text-ink outline-none placeholder:text-ink-3 focus:border-line-strong focus-visible:outline-none"
        />
      </label>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-ink-3">No service matches &quot;{q}&quot;.</p>
      )}

      {filtered.map((g) => (
        <section key={g.label} className="mb-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-line pb-2">
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-ink">
              <Link href={g.path} className="hover:text-accent">{g.long}</Link>
            </h2>
            <span className="u-eyebrow">{g.items.length} services</span>
          </div>
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((i) => (
              <li key={i.path}>
                <Link
                  href={i.path}
                  className="group flex items-baseline justify-between gap-3 rounded px-2 py-1.5 transition-colors hover:bg-raised"
                >
                  <span className="text-[15px] text-ink-2 group-hover:text-ink">{i.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-3">{i.operations} ops</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
