import type { Metadata } from 'next';
import Link from 'next/link';
import { EMULATORS, PROVIDERS, PROVIDER_INFO, emulatorsFor } from '@/lib/emulators';
import { EmulatorFilter } from '@/components/emulators/emulator-filter';
import { CodeBlock } from '@/components/emulators/code-block';
import { JsonLd } from '@/components/seo/json-ld';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Local cloud emulators for AWS, Azure, GCP and OCI services',
  description: `Run ${EMULATORS.length} AWS, Azure, Google Cloud and Oracle Cloud services locally with cloudemu: S3, SQS, DynamoDB, Lambda, Cosmos DB, Key Vault, Service Bus, Pub/Sub, BigQuery and more, in one Docker container.`,
  alternates: { canonical: '/emulators' },
};

export default function EmulatorsPage() {
  const groups = PROVIDERS.map((p) => ({
    provider: p,
    long: PROVIDER_INFO[p].long,
    path: `/emulators/${p}`,
    items: emulatorsFor(p).map((e) => ({
      path: e.path,
      name: e.name,
      short: e.short,
      provider: e.provider,
      providerLabel: PROVIDER_INFO[e.provider].label,
      operations: e.operations.length,
      keywords: `${e.native} ${e.service}`,
    })),
  }));

  return (
    <main className="mx-auto w-full min-w-0 max-w-5xl px-6 py-14">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Local cloud emulators',
          url: `${SITE_URL}/emulators`,
          numberOfItems: EMULATORS.length,
        }}
      />
      <header className="mb-10 flex flex-col gap-3 border-b border-line pb-8">
        <span className="u-eyebrow">Emulators</span>
        <h1 className="font-serif text-[clamp(36px,6vw,58px)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink">
          Every cloud service, running locally
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-2">
          {`cloudemu emulates ${EMULATORS.length} services across AWS, Azure, Google Cloud and Oracle Cloud from one process. Start it once, point your app, SDK, CLI or Terraform at it, and work without a cloud account or a bill. Pick a service to see how to run it and which operations it supports.`}
        </p>
        <div className="max-w-2xl">
          <CodeBlock label="BASH" code="docker run -p 4566-4570:4566-4570 ghcr.io/stackshy/cloudemu" />
        </div>
        <p className="text-sm text-ink-3">
          Coming from LocalStack, Floci or another emulator?{' '}
          <Link href="/compare" className="underline hover:text-ink">See how they compare</Link>.
        </p>
      </header>

      <EmulatorFilter groups={groups} />
    </main>
  );
}
