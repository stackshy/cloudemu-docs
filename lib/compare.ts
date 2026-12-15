// Comparison pages (/compare/*). Every claim about another project links to a
// source in `sources` and was checked on CHECKED_ON. cloudemu figures come
// from the emulator catalog and from running ghcr.io/stackshy/cloudemu:latest.
// Re-check the facts before changing a number.

import { EMULATORS, emulatorsFor } from '@/lib/emulators';

// Live counts, so the pages match the emulator list on every build.
const N = {
  all: EMULATORS.length,
  aws: emulatorsFor('aws').length,
  azure: emulatorsFor('azure').length,
  gcp: emulatorsFor('gcp').length,
  oci: emulatorsFor('oci').length,
};

export const CHECKED_ON = '15 December 2026';
export const CHECKED_ON_ISO = '2026-12-15';

export type Row = { label: string; cloudemu: string; them: string };
export type Step = { text: string; code?: string };
export type Source = { label: string; url: string };

export type Comparison = {
  slug: string;
  name: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  answer: string;
  rows: Row[];
  tableNote?: string;
  pickThem: string[];
  pickCloudemu: string[];
  switching?: { title: string; steps: Step[] };
  faq: { q: string; a: string }[];
  sources: Source[];
  emulators: { label: string; href: string };
};

export const RUN = 'docker run -p 4566-4570:4566-4570 ghcr.io/stackshy/cloudemu';
export const RUN_OCI =
  'docker run -p 4566-4571:4566-4571 ghcr.io/stackshy/cloudemu serve --host 0.0.0.0 --providers aws,azure,gcp,oci';

// Shown on every comparison page, so the limits are stated next to the claims.
export const CLOUDEMU_LIMITS = [
  'Auth is off by default, so any credentials work. With --enforce-auth, AWS requests are signature-checked and authorized against IAM policies, and Azure checks bearer tokens. GCP and OCI do not check auth yet.',
  'Services run in memory by default. Real engines are opt-in with the cloudemu:engines image: Lambda runs real Python and Node code, ElastiCache speaks the Redis protocol, and RDS can use Postgres or MySQL. Postgres in that image currently fails to start (issue #1819).',
  'Fault injection, the fake clock and the call recorder work in Go library mode only. Over the server you can add fixed latency (--latency), not failures.',
  'There is no web UI, and the Testcontainers module is Go only.',
  'The project is young (about 230 GitHub stars on 15 December 2026), so expect gaps. Check the services you need on the emulator list.',
];

const CLOUDEMU_SOURCES: Source[] = [
  { label: 'cloudemu README (license, install, persistence, Terraform)', url: 'https://github.com/stackshy/cloudemu' },
  { label: 'cloudemu service list', url: 'https://cloudemu.info/emulators' },
  { label: 'cloudemu image on GHCR', url: 'https://github.com/stackshy/cloudemu/pkgs/container/cloudemu' },
];

const COUNT_NOTE =
  'Service counts are as each project lists them. Projects count services differently, so compare the specific services your app uses.';

export const COMPARISONS: Comparison[] = [
  {
    slug: 'localstack',
    name: 'LocalStack',
    title: 'LocalStack alternative: cloudemu vs LocalStack (free, no token)',
    h1: 'cloudemu vs LocalStack: a free LocalStack alternative',
    description:
      'Looking for a LocalStack alternative? cloudemu is free, MIT and needs no account or auth token, and also covers Azure and GCP. An honest comparison.',
    intro:
      'LocalStack is the best-known local AWS emulator. Since 23 March 2026, its latest releases need a LocalStack account and an auth token, in CI too. Its free plan is for non-commercial use. cloudemu is a newer, MIT-licensed emulator. It serves AWS, Azure, GCP, OCI and Kubernetes from one container, with no account.',
    answer:
      'Pick LocalStack if you only use AWS and want the most mature tool with commercial support. Pick cloudemu if you want a free emulator with no account or token, or you use more than one cloud.',
    rows: [
      { label: 'Clouds', cloudemu: 'AWS, Azure, GCP, OCI and Kubernetes in one container (OCI is opt-in)', them: 'AWS. LocalStack also offers separate Snowflake and Azure emulators.' },
      { label: 'Services', cloudemu: `${N.all} (${N.aws} AWS, ${N.azure} Azure, ${N.gcp} GCP, ${N.oci} OCI)`, them: '104 AWS services on its docs list. Pricing page: Free 30+, Base 55+, Ultimate 110+.' },
      { label: 'Price', cloudemu: 'Free', them: 'Hobby plan free for non-commercial use. Base $39 and Ultimate $89 per license per month, billed annually.' },
      { label: 'Account or token', cloudemu: 'None', them: 'Account and auth token required for current releases, CI included' },
      { label: 'License', cloudemu: 'MIT', them: 'Commercial product. The open-source GitHub repo was archived in March 2026.' },
      { label: 'Docker image', cloudemu: 'About 32 MB compressed (amd64)', them: 'About 339 MB compressed (amd64)' },
      { label: 'AWS port', cloudemu: '4566', them: '4566' },
      { label: 'Persistence', cloudemu: 'Free: save state to one JSON file and restore it (--persist, cloudemu snapshot)', them: 'Local state persistence on paid plans' },
      { label: 'IAM enforcement', cloudemu: 'Free, opt-in (--enforce-auth): SigV4 signatures and IAM policies, including explicit deny', them: 'Paid plans: basic on Base, advanced policy testing on Ultimate' },
      { label: 'Fault injection', cloudemu: 'Go library mode only, not over the server yet', them: 'Chaos engineering add-on on the Enterprise plan' },
      { label: 'Track record', cloudemu: 'New project, about 230 GitHub stars', them: 'Widely used for years, about 65k GitHub stars' },
    ],
    tableNote: COUNT_NOTE,
    pickThem: [
      'You only use AWS and want the most mature, most widely used emulator.',
      'You need an AWS service that cloudemu does not cover yet.',
      'You need commercial support, or LocalStack features such as Cloud Pods and its web app.',
      'Your team already pays for LocalStack and it works for you.',
    ],
    pickCloudemu: [
      'You want a free emulator with no account, auth token or plan limits, in CI too.',
      'Your app uses Azure, GCP, OCI or Kubernetes as well as AWS.',
      'You want a small image (about 32 MB) that starts in under a second.',
      'You want persistence without a paid plan.',
    ],
    switching: {
      title: 'Switching from LocalStack',
      steps: [
        { text: 'Check that the AWS services you use are on the AWS emulator list (linked below).' },
        { text: 'Swap the image. AWS stays on port 4566, so AWS_ENDPOINT_URL=http://localhost:4566 keeps working.', code: RUN },
        { text: 'Remove LOCALSTACK_AUTH_TOKEN. cloudemu accepts any credentials.', code: 'export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1' },
        { text: 'cloudemu does not read LocalStack environment variables or run /etc/localstack/init scripts. Run your setup commands with the AWS CLI or Terraform after it starts.', code: 'aws --endpoint-url http://localhost:4566 s3 mb s3://my-bucket' },
      ],
    },
    faq: [
      { q: 'Is cloudemu a drop-in replacement for LocalStack?', a: `Often, if the AWS services you use are on cloudemu's list: AWS is on the same port (4566) and apps keep their real SDK clients. LocalStack lists more AWS services (104 against ${N.aws}). cloudemu does not support LocalStack environment variables, init scripts or Cloud Pods.` },
      { q: 'Does LocalStack still have a free version?', a: 'Yes. The Hobby plan is free for non-commercial use. It needs an account and an auth token, and covers 30+ AWS services.' },
      { q: 'Does cloudemu need an account or send telemetry?', a: 'No. It runs on your machine, accepts any credentials and sends no telemetry.' },
    ],
    sources: [
      { label: 'LocalStack pricing', url: 'https://www.localstack.cloud/pricing' },
      { label: 'LocalStack blog: moving to a single image (23 March 2026)', url: 'https://blog.localstack.cloud/localstack-single-image-next-steps/' },
      { label: 'LocalStack AWS service list', url: 'https://docs.localstack.cloud/aws/services/' },
      { label: 'LocalStack docs home (Snowflake and Azure)', url: 'https://docs.localstack.cloud' },
      { label: 'LocalStack GitHub repo (archived)', url: 'https://github.com/localstack/localstack' },
      { label: 'LocalStack image tags on Docker Hub', url: 'https://hub.docker.com/r/localstack/localstack/tags' },
      ...CLOUDEMU_SOURCES,
    ],
    emulators: { label: `All ${N.aws} AWS emulators`, href: '/emulators/aws' },
  },
  {
    slug: 'floci',
    name: 'Floci',
    title: 'cloudemu vs Floci: free multi-cloud emulators compared',
    h1: 'cloudemu vs Floci',
    description:
      'cloudemu and Floci are both free, MIT local emulators for AWS, Azure, GCP and OCI. How they differ: one container or four, services, real engines, testing tools.',
    intro:
      'Floci and cloudemu solve the same problem: run cloud APIs locally, free, with no account. Both are MIT licensed and cover AWS, Azure, GCP and OCI. Floci is larger and further along on AWS. cloudemu runs every cloud in one process and adds testing tools for Go.',
    answer:
      'Pick Floci for the widest AWS coverage, real Docker-backed engines and LocalStack compatibility. Pick cloudemu for every cloud in one container, or for Go testing tools such as fault injection and a fake clock.',
    rows: [
      { label: 'Clouds', cloudemu: 'AWS, Azure, GCP, OCI and Kubernetes', them: 'AWS, Azure, GCP and OCI' },
      { label: 'How it runs', cloudemu: 'One container. AWS 4566, Azure 4568, GCP 4569, Kubernetes 4570, OCI 4571 (opt-in).', them: 'A separate emulator and image per cloud (ports 4566, 4577, 4588, 4599), managed by floci-cli' },
      { label: 'Services', cloudemu: `${N.aws} AWS, ${N.azure} Azure, ${N.gcp} GCP, ${N.oci} OCI`, them: '138 AWS, 37 Azure, 30 GCP, 27 OCI (as listed on floci.io)' },
      { label: 'Price and license', cloudemu: 'Free, MIT, no account', them: 'Free, MIT, no account' },
      { label: 'Built with', cloudemu: 'Go', them: 'Java (Quarkus, compiled to a GraalVM native image)' },
      { label: 'Docker image', cloudemu: 'About 32 MB compressed (amd64)', them: 'About 96 MB compressed (AWS image, amd64)' },
      { label: 'Startup and memory', cloudemu: 'Under 1 s from docker run to first response, about 15 MiB idle (our measurement)', them: '24 ms start, 13 MiB idle (Floci\'s published figures)' },
      { label: 'Real engines', cloudemu: 'In memory by default. Opt-in with the cloudemu:engines image: real Lambda code (Python, Node), Redis protocol, Postgres or MySQL, Docker containers.', them: 'Docker-backed engines for Lambda, RDS, ElastiCache, ECS, EKS, OpenSearch and more' },
      { label: 'LocalStack compatibility', cloudemu: 'Same AWS port (4566) only', them: 'Reads LocalStack env vars, runs its init scripts and serves its health endpoint' },
      { label: 'Persistence', cloudemu: 'Save state to a JSON file and restore it', them: 'Four modes: memory, persistent, hybrid and write-ahead log' },
      { label: 'Testcontainers (start the emulator from tests)', cloudemu: 'Go', them: 'Java, Node.js, Python and Go' },
      { label: 'Web UI', cloudemu: 'None', them: 'floci-ui (a sidecar container)' },
      { label: 'Testing tools', cloudemu: 'Fault injection, fake clock and call recorder (Go library mode), network reachability checks (cloudemu net)', them: 'We found none in the docs on 15 December 2026' },
      { label: 'GitHub stars (15 Dec 2026)', cloudemu: 'About 230', them: 'About 32.5k (floci-io/floci)' },
    ],
    tableNote: `${COUNT_NOTE} Startup figures were measured in different ways, so they are not directly comparable.`,
    pickThem: [
      'You need the widest AWS or OCI coverage, or Docker-backed engines for services cloudemu keeps in memory, such as ECS, EKS and OpenSearch.',
      'You are migrating from LocalStack and want its env vars and init scripts to keep working.',
      'You want Testcontainers modules for Java, Node.js or Python, or a web UI.',
    ],
    pickCloudemu: [
      'You want every cloud in one container and one command.',
      'You need an Azure or GCP service that cloudemu covers and Floci does not list yet.',
      'You write Go and want to test retries and failures with fault injection and a fake clock.',
      'You want a Kubernetes API in memory, alongside the cloud APIs.',
    ],
    switching: {
      title: 'Switching from Floci',
      steps: [
        { text: 'Start one container instead of one per cloud.', code: RUN },
        { text: 'AWS stays on port 4566. Point Azure clients at 4568 instead of 4577 and GCP clients at 4569 instead of 4588. Azure uses HTTPS with a self-signed certificate, so trust it or turn off certificate checks in your local config.' },
        { text: 'For OCI, turn it on and use port 4571 instead of 4599.', code: RUN_OCI },
      ],
    },
    faq: [
      { q: 'Are cloudemu and Floci both free?', a: 'Yes. Both are MIT licensed and need no account or auth token.' },
      { q: 'Why do the service counts differ so much?', a: 'Each project counts services its own way, and each is stronger in different places. Floci lists more AWS and OCI services. cloudemu lists more Azure and GCP services. Check the specific services your app uses.' },
      { q: 'Can I run them side by side?', a: 'Yes, but both AWS emulators use port 4566, so map one of them to a different host port.' },
    ],
    sources: [
      { label: 'floci.io (service counts, startup figures, no telemetry)', url: 'https://floci.io' },
      { label: 'Floci GitHub README (engines, LocalStack compatibility, persistence)', url: 'https://github.com/floci-io/floci' },
      { label: 'Floci GitHub org (repos, Testcontainers modules)', url: 'https://github.com/floci-io' },
      { label: 'Floci image on Docker Hub', url: 'https://hub.docker.com/r/floci/floci/tags' },
      ...CLOUDEMU_SOURCES,
    ],
    emulators: { label: `All ${N.all} emulated services`, href: '/emulators' },
  },
  {
    slug: 'moto',
    name: 'Moto',
    title: 'cloudemu vs Moto: AWS mocking in Python vs a local emulator',
    h1: 'cloudemu vs Moto',
    description:
      'Moto mocks AWS in Python tests and can run as a server. cloudemu is a local emulator for AWS, Azure, GCP and OCI. How they compare, and how to switch.',
    intro:
      'Moto is the standard way to mock AWS in Python tests, with a @mock_aws decorator. It can also run as a standalone server for any language. cloudemu is a standalone emulator for AWS, Azure, GCP and OCI that any language talks to over the real cloud APIs.',
    answer:
      'Pick Moto for Python unit tests against AWS, or if you need an AWS service cloudemu lacks. Pick cloudemu for a long-running local cloud that also covers Azure, GCP and OCI.',
    rows: [
      { label: 'Clouds', cloudemu: 'AWS, Azure, GCP, OCI and Kubernetes', them: 'AWS' },
      { label: 'Services', cloudemu: `${N.all} (${N.aws} AWS)`, them: 'About 165 AWS services on its docs list' },
      { label: 'Modes', cloudemu: 'Server or Docker for any language, plus a Go library mode', them: 'Python decorator (@mock_aws), plus a server mode for any language' },
      { label: 'License', cloudemu: 'MIT', them: 'Apache-2.0' },
      { label: 'Docker image', cloudemu: 'About 32 MB compressed', them: 'About 101 MB (Docker Hub)' },
      { label: 'IAM checks', cloudemu: 'Opt-in (--enforce-auth): SigV4 signatures and IAM policies, including explicit deny', them: 'Basic, opt-in' },
      { label: 'Persistence', cloudemu: 'Save state to a JSON file and restore it', them: 'In memory, reset through its API' },
      { label: 'GitHub stars (15 Dec 2026)', cloudemu: 'About 230', them: 'About 8.8k' },
    ],
    tableNote: COUNT_NOTE,
    pickThem: [
      'You write Python tests and want to mock AWS with a decorator, no server.',
      'You need an AWS service Moto covers and cloudemu does not.',
    ],
    pickCloudemu: [
      'Your app uses Azure, GCP or OCI as well as AWS.',
      'You want one long-running local cloud for development, not just unit tests.',
      'You want state you can save and restore.',
    ],
    switching: {
      title: 'Switching from Moto',
      steps: [
        { text: 'Start cloudemu.', code: RUN },
        { text: 'Remove the @mock_aws decorator and point your boto3 client at cloudemu instead. Your code keeps its normal boto3 clients.', code: 'boto3.client("s3", endpoint_url="http://localhost:4566")' },
        { text: 'If you used moto_server, change the endpoint from port 5000 to 4566.' },
      ],
    },
    faq: [
      { q: 'Can I use Moto from languages other than Python?', a: 'Yes, in server mode (moto_server or the motoserver/moto Docker image). It covers AWS only.' },
      { q: 'Can cloudemu be used from Python?', a: 'Yes. Run the server and point boto3 at http://localhost:4566.' },
    ],
    sources: [
      { label: 'Moto GitHub repo', url: 'https://github.com/getmoto/moto' },
      { label: 'Moto server mode docs', url: 'https://docs.getmoto.org/en/latest/docs/server_mode.html' },
      { label: 'Moto service list', url: 'https://docs.getmoto.org/en/latest/docs/services/index.html' },
      { label: 'Moto IAM docs', url: 'https://docs.getmoto.org/en/latest/docs/iam.html' },
      { label: 'motoserver/moto on Docker Hub', url: 'https://hub.docker.com/r/motoserver/moto' },
      ...CLOUDEMU_SOURCES,
    ],
    emulators: { label: `All ${N.aws} AWS emulators`, href: '/emulators/aws' },
  },
  {
    slug: 'azurite',
    name: 'Azurite and the Azure emulators',
    title: 'Azure emulator: Azurite, Cosmos DB emulator and cloudemu compared',
    h1: 'Azure emulators: Azurite, Cosmos DB and cloudemu',
    description:
      `Microsoft ships separate emulators for Azure Storage (Azurite), Cosmos DB, Service Bus and Event Hubs. How they compare with cloudemu, which runs ${N.azure} Azure services.`,
    intro:
      `Microsoft ships one local emulator per service: Azurite for Storage, plus emulators for Cosmos DB, Service Bus and Event Hubs. We found no official emulator for Azure Resource Manager, the API that creates resource groups, VMs, virtual networks and Key Vaults. cloudemu serves ${N.azure} Azure services, including those, from one process.`,
    answer:
      'Use Microsoft\'s emulators when you need the closest behaviour for one of those services. Use cloudemu when your app touches many Azure services, or needs resources that have no official emulator.',
    rows: [
      { label: 'Storage', cloudemu: 'Blob, Queue and Table storage, plus storage accounts', them: 'Azurite: Blob, Queue and Table (Table in preview). MIT.' },
      { label: 'Cosmos DB', cloudemu: 'Included, in memory (API-compatible, not Microsoft\'s engine)', them: 'Cosmos DB emulator: free. The new Linux image supports the NoSQL API only.' },
      { label: 'Service Bus', cloudemu: 'Included, in memory (API-compatible)', them: 'Free container emulator: 1 namespace, 50 entities, no persistence' },
      { label: 'Event Hubs', cloudemu: 'Included, in memory (API-compatible)', them: 'Free container emulator: 1 namespace, 10 event hubs, no persistence' },
      { label: 'Resource groups, VMs, VNets, Key Vault', cloudemu: 'Included, through the Azure Resource Manager API', them: 'No official emulator found' },
      { label: 'How it runs', cloudemu: 'One process, HTTPS on port 4568 with a self-signed certificate', them: 'A separate emulator and port per service' },
      { label: 'Who builds it', cloudemu: 'The cloudemu project', them: 'Microsoft' },
    ],
    pickThem: [
      'You only need Storage, Cosmos DB, Service Bus or Event Hubs and want Microsoft\'s own emulator.',
      'You need the Cosmos DB APIs beyond NoSQL that the Windows emulator offers.',
    ],
    pickCloudemu: [
      'Your app uses several Azure services and you want one process instead of four emulators.',
      'You need resource groups, VMs, VNets or Key Vault locally.',
      'You also use AWS or GCP.',
    ],
    faq: [
      { q: 'Is Azurite the official Azure Storage emulator?', a: 'Yes. Microsoft\'s docs say it supersedes the old Azure Storage Emulator. It supports Blob, Queue and Table storage.' },
      { q: 'Is there an emulator for Azure Key Vault?', a: 'We found no official Microsoft one. cloudemu emulates Key Vault secrets on port 4568.' },
    ],
    sources: [
      { label: 'Microsoft Learn: Azurite', url: 'https://learn.microsoft.com/en-us/azure/storage/common/storage-use-azurite' },
      { label: 'Azurite GitHub repo', url: 'https://github.com/Azure/Azurite' },
      { label: 'Microsoft Learn: Cosmos DB emulator', url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/emulator' },
      { label: 'Microsoft Learn: Cosmos DB Linux emulator', url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/emulator-linux' },
      { label: 'Microsoft Learn: Service Bus emulator', url: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/overview-emulator' },
      { label: 'Microsoft Learn: Event Hubs emulator', url: 'https://learn.microsoft.com/en-us/azure/event-hubs/overview-emulator' },
      ...CLOUDEMU_SOURCES,
    ],
    emulators: { label: `All ${N.azure} Azure emulators`, href: '/emulators/azure' },
  },
  {
    slug: 'gcloud-emulators',
    name: 'the gcloud emulators',
    title: 'GCP emulator: gcloud emulators vs cloudemu',
    h1: 'GCP emulators: gcloud emulators vs cloudemu',
    description:
      `Google ships local emulators for Pub/Sub, Firestore, Datastore, Bigtable and Spanner. How they compare with cloudemu, which runs ${N.gcp} GCP services, Cloud Storage included.`,
    intro:
      `The gcloud CLI ships emulators for Pub/Sub, Firestore, Datastore, Bigtable and Spanner. Each runs as its own process on its own port. Google does not list one for Cloud Storage, Compute Engine or IAM. cloudemu serves ${N.gcp} GCP services from one process on port 4569.`,
    answer:
      'Use Google\'s emulators when you need the closest behaviour for those five services. Use cloudemu when your app also needs Cloud Storage, Compute Engine, IAM or other GCP services locally.',
    rows: [
      { label: 'Services', cloudemu: `${N.gcp} GCP services, including Cloud Storage, Compute Engine, IAM, BigQuery and Cloud Run`, them: 'Pub/Sub, Firestore, Datastore, Bigtable and Spanner' },
      { label: 'Pub/Sub, Firestore, Bigtable, Spanner', cloudemu: 'Included, in memory (API-compatible, not Google\'s engine)', them: 'One emulator each, built by Google' },
      { label: 'Datastore', cloudemu: 'Not included', them: 'Legacy emulator. Google points to the Firestore emulator in Datastore mode.' },
      { label: 'Cloud Storage', cloudemu: 'Included', them: 'No official emulator' },
      { label: 'How it runs', cloudemu: 'One process on port 4569', them: 'A separate process per emulator, each on its own port' },
      { label: 'Requirements', cloudemu: 'Docker, or a single binary', them: 'gcloud CLI. Pub/Sub needs a JDK. Firestore and Datastore need Java 21+.' },
      { label: 'Who builds it', cloudemu: 'The cloudemu project', them: 'Google' },
    ],
    pickThem: [
      'You only need Pub/Sub, Firestore, Datastore, Bigtable or Spanner and want Google\'s own emulator.',
      'You need Datastore specifically.',
    ],
    pickCloudemu: [
      'You need Cloud Storage, Compute Engine, IAM or other GCP services locally.',
      'You want one process instead of several emulators.',
      'You also use AWS or Azure.',
    ],
    faq: [
      { q: 'Is there an official Cloud Storage emulator?', a: 'Google does not list one among the gcloud emulators. cloudemu emulates Cloud Storage on port 4569.' },
      { q: 'Do I need Java to run cloudemu?', a: 'No. It is a single Go binary, or one Docker image.' },
    ],
    sources: [
      { label: 'gcloud emulators reference', url: 'https://docs.cloud.google.com/sdk/gcloud/reference/emulators' },
      { label: 'gcloud beta emulators reference', url: 'https://docs.cloud.google.com/sdk/gcloud/reference/beta/emulators' },
      { label: 'Pub/Sub emulator', url: 'https://docs.cloud.google.com/pubsub/docs/emulator' },
      { label: 'Firestore emulator', url: 'https://docs.cloud.google.com/firestore/native/docs/emulator' },
      { label: 'Datastore emulator', url: 'https://docs.cloud.google.com/datastore/docs/tools/datastore-emulator' },
      { label: 'Bigtable emulator', url: 'https://docs.cloud.google.com/bigtable/docs/emulator' },
      { label: 'Spanner emulator', url: 'https://docs.cloud.google.com/spanner/docs/emulator' },
      ...CLOUDEMU_SOURCES,
    ],
    emulators: { label: `All ${N.gcp} GCP emulators`, href: '/emulators/gcp' },
  },
];

export function findComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}
