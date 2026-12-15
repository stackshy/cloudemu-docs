import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CHECKED_ON, CHECKED_ON_ISO, COMPARISONS } from '@/lib/compare';
import { JsonLd } from '@/components/seo/json-ld';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'Local cloud emulators compared: LocalStack, Floci, Moto, Azurite' },
  description:
    'Local cloud emulators compared with cloudemu: LocalStack, Floci, Moto, Azurite and the gcloud emulators. Honest, sourced and dated.',
  alternates: { canonical: '/compare' },
};

export default function ComparePage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl px-6 py-14">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Local cloud emulator comparisons',
            itemListElement: COMPARISONS.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.h1,
              url: `${SITE_URL}/compare/${c.slug}`,
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Compare', item: `${SITE_URL}/compare` }],
          },
        ]}
      />
      <header className="mb-10 flex flex-col gap-3 border-b border-line pb-8">
        <span className="u-eyebrow">Compare</span>
        <h1 className="font-serif text-[clamp(36px,6vw,58px)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink">
          Local cloud emulator comparisons
        </h1>
        <p className="text-lg leading-relaxed text-ink-2">
          Honest comparisons with other local cloud emulators, including where they are the better choice. Every claim
          about another project links to its source.
        </p>
        <p className="font-mono text-xs text-ink-3">
          Facts checked on <time dateTime={CHECKED_ON_ISO}>{CHECKED_ON}</time>.
        </p>
      </header>

      <ul className="space-y-3">
        {COMPARISONS.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/compare/${c.slug}`}
              className="group block rounded-lg border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-medium text-ink">{c.h1}</span>
                <ArrowRight className="size-4 shrink-0 text-ink-3 group-hover:text-ink" />
              </span>
              <span className="mt-1 block text-[15px] leading-relaxed text-ink-2">{c.answer}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
