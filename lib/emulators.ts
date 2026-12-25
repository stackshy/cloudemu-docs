/**
 * emulators.ts — the data behind /emulators: one page per cloud service that
 * cloudemu emulates.
 *
 * Joins three sources:
 *   - lib/coverage.generated.ts: services, native names and operations,
 *     generated from the product's driver interfaces (scripts/import-coverage.mjs);
 *   - data/emulator-catalog.json: the product name and URL slug for each
 *     native service (hand-maintained, one line per service);
 *   - data/aws-cli-examples.json: an AWS CLI command per service, each one run
 *     against `cloudemu serve` before it was added.
 */
import catalogJson from '@/data/emulator-catalog.json';
import cliJson from '@/data/aws-cli-examples.json';
import { EMULATOR_DETAILS, type EmulatorDetails } from '@/data/emulator-details';
import { coverage, nongoals, type CoverageOperation } from './coverage.generated';

export type Provider = 'aws' | 'azure' | 'gcp' | 'oci';

export const PROVIDERS: Provider[] = ['aws', 'azure', 'gcp', 'oci'];

export const PROVIDER_INFO: Record<
  Provider,
  { label: string; long: string; port: number; scheme: 'http' | 'https'; account: string }
> = {
  aws: { label: 'AWS', long: 'Amazon Web Services', port: 4566, scheme: 'http', account: 'AWS account' },
  azure: { label: 'Azure', long: 'Microsoft Azure', port: 4568, scheme: 'https', account: 'Azure subscription' },
  gcp: { label: 'GCP', long: 'Google Cloud', port: 4569, scheme: 'http', account: 'Google Cloud project' },
  oci: { label: 'OCI', long: 'Oracle Cloud Infrastructure', port: 4571, scheme: 'http', account: 'Oracle Cloud account' },
};

/** Portable service id → existing docs page that explains it in depth. */
const DOCS_PAGE: Record<string, string> = {
  storage: 'storage',
  messagequeue: 'messagequeue',
  database: 'database',
  compute: 'compute',
  cache: 'cache',
  dns: 'dns',
  eventbus: 'eventbus',
  iam: 'iam',
  loadbalancer: 'loadbalancer',
  logging: 'logging',
  monitoring: 'monitoring',
  networking: 'networking',
  notification: 'notification',
  secrets: 'secrets',
  serverless: 'serverless',
  containerregistry: 'containerregistry',
  relationaldb: 'relationaldb',
  parameterstore: 'parameter-store',
  tablestorage: 'tablestorage',
  bigtable: 'bigtable',
  keyspaces: 'keyspaces',
  memorydb: 'memorydb',
  managedcassandra: 'managedcassandra',
  cosmospostgresql: 'cosmospostgresql',
  databricks: 'databricks',
  azuresearch: 'ai-search',
  networkfirewall: 'networkfirewall',
  ecs: 'container-orchestration',
  eks: 'kubernetes',
  aks: 'kubernetes',
  gke: 'kubernetes',
  bedrock: 'ai',
  azureai: 'ai',
  sagemaker: 'machine-learning',
  vertexai: 'machine-learning',
  resourceexplorer2: 'resource-discovery',
  resourcegraph: 'resource-discovery',
  cloudasset: 'resource-discovery',
};

type CatalogRow = [slug: string, name: string, short: string];
const catalog = catalogJson as unknown as Record<Provider, Record<string, CatalogRow>>;
const cliExamples = cliJson as Record<string, string>;

export type Sibling = { provider: Provider; slug: string; name: string };

export type Emulator = {
  provider: Provider;
  native: string;
  slug: string;
  name: string;
  short: string;
  service: string;
  operations: CoverageOperation[];
  awsCli?: string;
  limits: string[];
  details?: EmulatorDetails;
  siblings: Sibling[];
  docsPath?: string;
  path: string;
};

/**
 * The limits of a service that apply to one cloud. The notes are kept per
 * portable service, so a note that opens with another cloud's name is about
 * that cloud's version of the service.
 */
function limitsFor(service: string, provider: Provider): string[] {
  return (nongoals[service] ?? []).filter((text) => {
    const cloud = /^\W*(AWS|Amazon|Azure|GCP|Google|OCI|Oracle)\b/.exec(text)?.[1];
    const owner = cloud && ({ AWS: 'aws', Amazon: 'aws', Azure: 'azure', GCP: 'gcp', Google: 'gcp', OCI: 'oci', Oracle: 'oci' } as Record<string, Provider>)[cloud];
    return !owner || owner === provider;
  });
}

function build(): Emulator[] {
  const out: Emulator[] = [];

  for (const entry of coverage) {
    for (const provider of PROVIDERS) {
      const native = entry.providers[provider];
      const row = native ? catalog[provider]?.[native] : undefined;
      if (!native || !row) continue; // internal plumbing APIs have no catalog row
      const [slug, name, short] = row;

      out.push({
        provider,
        native,
        slug,
        name,
        short,
        service: entry.service,
        operations: entry.operations,
        awsCli: provider === 'aws' ? cliExamples[native] : undefined,
        limits: limitsFor(entry.service, provider),
        details: EMULATOR_DETAILS[`${provider}/${slug}`],
        siblings: [],
        docsPath: DOCS_PAGE[entry.service] ? `/docs/services/${DOCS_PAGE[entry.service]}` : undefined,
        path: `/emulators/${provider}/${slug}`,
      });
    }
  }

  // The same portable service on the other clouds (SQS ↔ Service Bus ↔ Pub/Sub).
  for (const e of out) {
    e.siblings = out
      .filter((o) => o.service === e.service && o.provider !== e.provider)
      .map((o) => ({ provider: o.provider, slug: o.slug, name: o.name }));
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export const EMULATORS: Emulator[] = build();

export function emulatorsFor(provider: Provider): Emulator[] {
  return EMULATORS.filter((e) => e.provider === provider);
}

export function findEmulator(provider: string, slug: string): Emulator | undefined {
  return EMULATORS.find((e) => e.provider === provider && e.slug === slug);
}

export function isProvider(p: string): p is Provider {
  return (PROVIDERS as string[]).includes(p);
}

/** Search-result title: "Amazon SQS emulator: run SQS locally with Docker". */
export function emulatorTitle(e: Emulator): string {
  return `${e.name} emulator: run ${e.short} locally with Docker`;
}

export function emulatorDescription(e: Emulator): string {
  if (e.details) return e.details.description;
  const p = PROVIDER_INFO[e.provider];
  return `Run ${e.name} on your machine with cloudemu, in one Docker container. ${e.operations.length} supported operations, the real ${p.label} SDKs and CLIs, no ${p.account} and no bill.`;
}
