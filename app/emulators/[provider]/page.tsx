import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PROVIDERS, PROVIDER_INFO, emulatorsFor, isProvider } from '@/lib/emulators';
import { EmulatorFilter } from '@/components/emulators/emulator-filter';
import { CodeBlock } from '@/components/emulators/code-block';
import { dockerCommand } from '@/components/emulators/snippets';

export function generateStaticParams() {
  return PROVIDERS.map((provider) => ({ provider }));
}

export async function generateMetadata(props: { params: Promise<{ provider: string }> }): Promise<Metadata> {
  const { provider } = await props.params;
  if (!isProvider(provider)) notFound();
  const info = PROVIDER_INFO[provider];
  const list = emulatorsFor(provider);
  return {
    title: `${info.label} emulator: run ${list.length} ${info.long} services locally`,
    description: `Run ${list.length} ${info.long} services on your machine with cloudemu, in one Docker container: ${list
      .slice(0, 6)
      .map((e) => e.short)
      .join(', ')} and more. Real ${info.label} SDKs and CLIs, no ${info.account}.`,
    alternates: { canonical: `/emulators/${provider}` },
  };
}

export default async function ProviderPage(props: { params: Promise<{ provider: string }> }) {
  const { provider } = await props.params;
  if (!isProvider(provider)) notFound();
  const info = PROVIDER_INFO[provider];
  const list = emulatorsFor(provider);

  return (
    <main className="mx-auto w-full min-w-0 max-w-5xl px-6 py-14">
      <Link
        href="/emulators"
        className="mb-8 inline-flex items-center gap-2 font-mono text-xs text-ink-3 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All emulators
      </Link>
      <header className="mb-10 flex flex-col gap-3 border-b border-line pb-8">
        <span className="u-eyebrow">{info.long}</span>
        <h1 className="font-serif text-[clamp(36px,6vw,58px)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink">
          {info.label} emulator
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-2">
          {`Run ${list.length} ${info.long} services locally from one container. Your app keeps its real ${info.label} SDK clients, and only the endpoint changes. No ${info.account}, nothing billed.`}
        </p>
        <div className="max-w-2xl">
          <CodeBlock label="BASH" code={dockerCommand(provider)} />
        </div>
      </header>

      <EmulatorFilter
        groups={[
          {
            provider,
            long: `${info.label} services`,
            path: `/emulators/${provider}`,
            items: list.map((e) => ({
              path: e.path,
              name: e.name,
              short: e.short,
              provider: e.provider,
              providerLabel: info.label,
              operations: e.operations.length,
      keywords: `${e.native} ${e.service}`,
            })),
          },
        ]}
      />
    </main>
  );
}
