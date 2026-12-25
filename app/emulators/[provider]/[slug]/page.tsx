import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  EMULATORS,
  PROVIDER_INFO,
  emulatorDescription,
  emulatorTitle,
  findEmulator,
  type Emulator,
} from '@/lib/emulators';
import { CodeBlock } from '@/components/emulators/code-block';
import { LimitItem, OperationList } from '@/components/emulators/details';
import { connectNote, connectSnippets, dockerCommand } from '@/components/emulators/snippets';
import { JsonLd } from '@/components/seo/json-ld';
import { SITE_URL } from '@/lib/seo';

type Params = { params: Promise<{ provider: string; slug: string }> };

export function generateStaticParams() {
  return EMULATORS.map((e) => ({ provider: e.provider, slug: e.slug }));
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { provider, slug } = await props.params;
  const e = findEmulator(provider, slug);
  if (!e) notFound();
  return {
    title: emulatorTitle(e),
    description: emulatorDescription(e),
    alternates: { canonical: e.path },
  };
}

function faq(e: Emulator) {
  if (e.details) return e.details.faq;
  const p = PROVIDER_INFO[e.provider];
  return [
    {
      q: `Can I run ${e.name} locally?`,
      a: `Yes. cloudemu serves the ${e.short} API from memory, with ${e.operations.length} supported operations. Start it with "${dockerCommand(e.provider)}" and point your app at ${p.scheme}://127.0.0.1:${p.port}.`,
    },
    {
      q: `Do I need ${p.account === 'AWS account' ? 'an' : 'a'} ${p.account}?`,
      a: `No. cloudemu runs on your machine, accepts any credentials by default and bills nothing.`,
    },
    {
      q: 'Do I have to change my code or write test files?',
      a: `No. Your app keeps its real ${p.label} SDK clients and only the endpoint changes, through configuration. You do not need a test file or a Go import.`,
    },
  ];
}

export default async function EmulatorPage(props: Params) {
  const { provider, slug } = await props.params;
  const e = findEmulator(provider, slug);
  if (!e) notFound();
  const p = PROVIDER_INFO[e.provider];
  const snippets = connectSnippets(e);
  const questions = faq(e);

  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl px-6 py-14">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Emulators', item: `${SITE_URL}/emulators` },
              { '@type': 'ListItem', position: 2, name: p.label, item: `${SITE_URL}/emulators/${e.provider}` },
              { '@type': 'ListItem', position: 3, name: e.name, item: `${SITE_URL}${e.path}` },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: questions.map((x) => ({
              '@type': 'Question',
              name: x.q,
              acceptedAnswer: { '@type': 'Answer', text: x.a },
            })),
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="mb-8 font-mono text-xs text-ink-3">
        <Link href="/emulators" className="hover:text-ink">Emulators</Link>
        <span className="mx-2">/</span>
        <Link href={`/emulators/${e.provider}`} className="hover:text-ink">{p.label}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink-2">{e.short}</span>
      </nav>

      <header className="mb-10 border-b border-line pb-8">
        <span className="u-eyebrow">{p.long} · local emulator</span>
        <h1 className="font-serif mt-3 text-[clamp(32px,5.5vw,52px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">
          {e.name} emulator
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-2">
          {e.details?.intro ?? `Run ${e.name} on your machine. cloudemu serves the ${e.short} API from memory, so your app, the ${p.label} SDKs, the CLI and Terraform work against it unchanged. No ${p.account}, nothing billed.`}
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 font-mono text-[11px] text-ink-3">
          {[`${e.operations.length} operations`, `${p.label} :${p.port}`, 'No account needed', 'MIT licensed'].map((t) => (
            <li key={t} className="rounded border border-line bg-surface px-2 py-0.5">{t}</li>
          ))}
        </ul>
      </header>

      <section className="mb-12">
        <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">Start it</h2>
        <p className="text-ink-2">{`One command starts cloudemu with ${p.label} on port ${p.port}.`}</p>
        <CodeBlock label="BASH" code={dockerCommand(e.provider)} />
        <p className="text-sm text-ink-3">
          Prefer a binary? <code className="u-chip-code">brew install stackshy/tap/cloudemu</code>, then{' '}
          <code className="u-chip-code">{e.provider === 'oci' ? 'cloudemu serve --providers oci' : 'cloudemu serve'}</code>.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">Point your app at it</h2>
        <p className="text-ink-2">
          {e.details?.connect?.text ?? `Your app keeps its normal ${p.label} client. You only change where it sends requests.`}
        </p>
        {snippets.map((s) => (
          <CodeBlock key={s.label} label={s.label} code={s.code} />
        ))}
        <p className="text-sm text-ink-3">{connectNote(e)}</p>
      </section>

      {e.details && (
        <section className="mb-12">
          <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">Try it</h2>
          <p className="text-ink-2">{e.details.example.text}</p>
          {e.details.example.snippets.map((s) => (
            <CodeBlock key={s.label} label={s.label} code={s.code} />
          ))}
          {e.details.example.output && (
            <>
              <p className="text-ink-2">It prints:</p>
              <CodeBlock label="OUTPUT" code={e.details.example.output} />
            </>
          )}
        </section>
      )}

      {e.details && e.details.missing.length > 0 && (
        <section className="mb-12">
          <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">What does not work</h2>
          <p className="mb-3 text-ink-2">Checked with cloudemu 2.16.0.</p>
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            {e.details.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-12">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-ink">Supported operations</h2>
          <span className="u-eyebrow">{e.operations.length} total</span>
        </div>
        <p className="mb-4 text-ink-2">
          {`What the ${e.short} emulation supports today, by cloudemu's operation name. Your app still calls the real ${e.short} API. The list is generated from the emulator's code, so it matches the release.`}
        </p>
        <OperationList operations={e.operations} />
      </section>

      {e.limits.length > 0 && (
        <section className="mb-12">
          <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">Good to know</h2>
          <p className="mb-3 text-ink-2">{`Where the emulator differs from the real ${e.short} service.`}</p>
          <ul className="space-y-3">
            {e.limits.map((l) => (
              <LimitItem key={l} text={l} />
            ))}
          </ul>
        </section>
      )}

      {e.siblings.length > 0 && (
        <section className="mb-12">
          <h2 className="font-serif mb-2 text-2xl font-semibold tracking-[-0.015em] text-ink">
            The same service on other clouds
          </h2>
          <p className="mb-4 text-ink-2">cloudemu emulates the equivalent service on these clouds too, from the same process.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {e.siblings.map((s) => (
              <li key={`${s.provider}/${s.slug}`}>
                <Link
                  href={`/emulators/${s.provider}/${s.slug}`}
                  className="group flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-line-strong"
                >
                  <span className="text-[15px] text-ink-2 group-hover:text-ink">{s.name}</span>
                  <span className="font-mono text-[11px] text-ink-3">{PROVIDER_INFO[s.provider].label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-12">
        <h2 className="font-serif mb-3 text-2xl font-semibold tracking-[-0.015em] text-ink">FAQ</h2>
        <dl className="space-y-5">
          {questions.map((x) => (
            <div key={x.q}>
              <dt className="font-medium text-ink">{x.q}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-ink-2">{x.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-line pt-8">
        <h2 className="u-eyebrow mb-3">Next steps</h2>
        <ul className="space-y-2 text-[15px]">
          {e.details?.links?.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
                {l.label} <ArrowRight className="size-3.5" />
              </Link>
            </li>
          ))}
          {e.docsPath && (
            <li>
              <Link href={e.docsPath} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
                {`How the ${e.short} emulation works`} <ArrowRight className="size-3.5" />
              </Link>
            </li>
          )}
          <li>
            <Link href="/docs/integration" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
              Integrate cloudemu into an existing app <ArrowRight className="size-3.5" />
            </Link>
          </li>
          <li>
            <a
              href="https://github.com/stackshy/cloudemu/tree/development/examples/local-dev"
              className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"
            >
              Runnable local-dev example (docker compose, boto3, Node, Terraform) <ArrowRight className="size-3.5" />
            </a>
          </li>
          <li>
            <Link href={`/emulators/${e.provider}`} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
              {`All ${p.label} emulators`} <ArrowRight className="size-3.5" />
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
