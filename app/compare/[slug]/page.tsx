import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { CHECKED_ON, CHECKED_ON_ISO, CLOUDEMU_LIMITS, COMPARISONS, RUN, findComparison } from '@/lib/compare';
import { CodeBlock } from '@/components/emulators/code-block';
import { JsonLd } from '@/components/seo/json-ld';
import { SITE_URL } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { slug } = await props.params;
  const c = findComparison(slug);
  if (!c) notFound();
  return { title: { absolute: c.title }, description: c.description, alternates: { canonical: `/compare/${c.slug}` } };
}

const H2 = 'font-serif mb-3 text-2xl font-semibold tracking-[-0.015em] text-ink';
const LINK = 'inline-flex items-center gap-1.5 text-ink-2 hover:text-ink';

function PickList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <h3 className="font-medium text-ink">{title}</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

export default async function ComparisonPage(props: Params) {
  const { slug } = await props.params;
  const c = findComparison(slug);
  if (!c) notFound();
  const url = `${SITE_URL}/compare/${c.slug}`;
  const checked = c.checked ?? { label: CHECKED_ON, iso: CHECKED_ON_ISO };
  const Checked = () => <time dateTime={checked.iso}>{checked.label}</time>;
  const others = COMPARISONS.filter((o) => o.slug !== c.slug);

  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl px-6 py-14">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: c.title,
            description: c.description,
            url,
            dateModified: checked.iso,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Compare', item: `${SITE_URL}/compare` },
              { '@type': 'ListItem', position: 2, name: c.h1, item: url },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: c.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="mb-8 font-mono text-xs text-ink-3">
        <Link href="/compare" className="hover:text-ink">Compare</Link>
        <span className="mx-2">/</span>
        <span className="text-ink-2">{c.name}</span>
      </nav>

      <header className="mb-10 border-b border-line pb-8">
        <span className="u-eyebrow">Comparison</span>
        <h1 className="font-serif mt-3 text-[clamp(32px,5.5vw,52px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">
          {c.h1}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-2">{c.intro}</p>
        <p className="mt-3 font-mono text-xs text-ink-3">
          Facts checked on <Checked />. Sources are listed at the end.
        </p>
      </header>

      <section className="mb-12 rounded-lg border border-line-strong bg-surface p-5">
        <h2 className="u-eyebrow mb-2">The short answer</h2>
        <p className="text-[17px] leading-relaxed text-ink">{c.answer}</p>
      </section>

      <section className="mb-12">
        <h2 className={H2}>Side by side</h2>
        <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-line text-left">
          <caption className="sr-only">{`${c.h1}, checked on ${checked.label}`}</caption>
          <thead className="hidden bg-surface sm:table-header-group">
            <tr className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
              <td className="w-[160px] px-4 py-2.5" />
              <th scope="col" className="px-4 py-2.5 font-normal">cloudemu</th>
              <th scope="col" className="px-4 py-2.5 font-normal">{c.name}</th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.label} className="grid gap-1.5 border-t border-line px-4 py-3 first:border-t-0 sm:table-row sm:p-0">
                <th scope="row" className="align-top text-sm font-medium text-ink sm:border-t sm:border-line sm:px-4 sm:py-3">
                  {r.label}
                </th>
                <td className="align-top text-[15px] leading-relaxed text-ink-2 sm:border-t sm:border-line sm:px-4 sm:py-3">
                  <span className="font-mono text-[11px] text-ink-3 sm:hidden">cloudemu: </span>
                  {r.cloudemu}
                </td>
                <td className="align-top text-[15px] leading-relaxed text-ink-2 sm:border-t sm:border-line sm:px-4 sm:py-3">
                  <span className="font-mono text-[11px] text-ink-3 sm:hidden">{`${c.name}: `}</span>
                  {r.them}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-ink-3">
          {c.tableNote ? `${c.tableNote} ` : ''}Last checked on <Checked />.
        </p>
      </section>

      {c.example && (
        <section className="mb-12">
          <h2 className={H2}>{c.example.title}</h2>
          <p className="text-[15px] leading-relaxed text-ink-2">{c.example.text}</p>
          {c.example.snippets.map((x) => (
            <CodeBlock key={x.label} label={x.label} code={x.code} />
          ))}
          {c.example.after && <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{c.example.after}</p>}
        </section>
      )}

      <section className="mb-12">
        <h2 className={H2}>Which one to pick</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <PickList title={`Pick ${c.name} if`} items={c.pickThem} />
          <PickList title="Pick cloudemu if" items={c.pickCloudemu} />
        </div>
      </section>

      <section className="mb-12">
        <h2 className={H2}>What cloudemu does not do yet</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
          {CLOUDEMU_LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      {c.switching && (
        <section className="mb-12">
          <h2 className={H2}>{c.switching.title}</h2>
          <ol className="list-decimal space-y-4 pl-5">
            {c.switching.steps.map((s) => (
              <li key={s.text} className="text-[15px] leading-relaxed text-ink-2">
                {s.text}
                {s.code && <CodeBlock label={s.lang ?? 'BASH'} code={s.code} />}
              </li>
            ))}
          </ol>
          <Link href={c.emulators.href} className={`${LINK} mt-2 text-[15px]`}>
            {c.emulators.label} <ArrowRight className="size-3.5" />
          </Link>
        </section>
      )}

      <section className="mb-12">
        <h2 className={H2}>FAQ</h2>
        <dl className="space-y-5">
          {c.faq.map((x) => (
            <div key={x.q}>
              <dt className="font-medium text-ink">{x.q}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-ink-2">{x.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mb-12">
        <h2 className={H2}>Sources and how we checked</h2>
        <p className="mb-3 text-[15px] leading-relaxed text-ink-2">
          Claims about other projects come from their own pages, checked on <Checked />. cloudemu figures come from its
          service list and from running the latest image. Projects change quickly; if something here is out of date,{' '}
          <a href="https://github.com/stackshy/cloudemu-docs/issues" className="underline hover:text-ink">open an issue</a>.
        </p>
        <ul className="space-y-1.5 text-[15px]">
          {c.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noopener noreferrer" className="text-ink-2 underline decoration-line-strong hover:text-ink">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line pt-8">
        <h2 className="u-eyebrow mb-3">Try cloudemu</h2>
        <CodeBlock label="BASH" code={RUN} />
        <p className="text-[15px] text-ink-2">
          Then point your SDK, CLI or Terraform at it, for example AWS at{' '}
          <code className="u-chip-code">http://localhost:4566</code>.
        </p>
        <ul className="mt-4 space-y-2 text-[15px]">
          <li>
            <Link href="/docs/integration" className={LINK}>
              Integrate cloudemu into an existing app <ArrowRight className="size-3.5" />
            </Link>
          </li>
          <li>
            <Link href={c.emulators.href} className={LINK}>
              {c.emulators.label} <ArrowRight className="size-3.5" />
            </Link>
          </li>
          <li>
            <a href="https://github.com/stackshy/cloudemu" className={LINK}>
              cloudemu on GitHub <ArrowRight className="size-3.5" />
            </a>
          </li>
        </ul>
        <h2 className="u-eyebrow mb-3 mt-8">Other comparisons</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/compare/${o.slug}`}
                className="group flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-line-strong"
              >
                <span className="text-[15px] text-ink-2 group-hover:text-ink">{o.h1}</span>
                <ArrowRight className="size-3.5 shrink-0 text-ink-3" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
