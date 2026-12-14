/**
 * product.ts — the single source of truth for product facts and numbers.
 *
 * Every stat, count, provider name, run mode, and command shown on the
 * marketing surfaces MUST come from here. No hard-coded numbers in
 * components. Numbers are derived from the product repo (github.com/stackshy/cloudemu):
 *   - providers: cloudemu.go exports NewAWS / NewAzure / NewGCP / NewOCI (exactly 4).
 *   - sdkCompatServices: total provider service implementations (AWS 77 + Azure 78 + GCP 57 + OCI 10 = 222).
 *   - serviceDomains: distinct service interfaces in docs/coverage/coverage.json (179, spanning 4,200+ operations).
 *   - ports/reset: docs/standalone-server.md.
 * When the product adds services, update the counts here and nowhere else.
 */

export const PRODUCT = {
  name: 'cloudemu',
  tagline: 'A local emulator for AWS, Azure, GCP, OCI and Kubernetes. Run one container and point your app at it.',
  module: 'github.com/stackshy/cloudemu/v2',
  goVersion: '1.25',
  /** The primary way to run cloudemu: one container, then point the app at it. */
  install: 'docker run -p 4566-4570:4566-4570 ghcr.io/stackshy/cloudemu',
  /** Only for Go unit tests inside code that imports cloudemu. */
  goGet: 'go get github.com/stackshy/cloudemu/v2',
  dockerImage: 'ghcr.io/stackshy/cloudemu:latest',
  repo: 'https://github.com/stackshy/cloudemu',
  email: 'connect@cloudemu.info',
  license: 'MIT',

  providers: ['AWS', 'Azure', 'GCP', 'OCI'] as const,

  ports: { aws: 4566, azure: 4568, gcp: 4569, kubernetes: 4570, oci: 4571 } as const,
  resetEndpoint: '/_cloudemu/reset',
} as const;

export const STATS = {
  clouds: 4, // AWS, Azure, GCP, OCI
  serviceDomains: 179, // distinct service interfaces (coverage.json)
  sdkCompatServices: 222, // provider impls: AWS 77 + Azure 78 + GCP 57 + OCI 10
  runModes: 3,
  latency: '~10 ms', // in-process, per call
} as const;

export interface RunMode {
  id: 'in-process' | 'server' | 'docker';
  label: string;
  tagline: string;
  blurb: string;
  languages: string;
  command: string;
  lang: 'go' | 'bash';
}

export const RUN_MODES: RunMode[] = [
  {
    id: 'in-process',
    label: 'In-process',
    tagline: 'Go unit tests, zero network',
    blurb:
      'For Go unit tests: host the server in-process with httptest and point the SDK’s endpoint at it. To integrate a running app, use server mode instead. Calls return in ~10 ms.',
    languages: 'Go',
    lang: 'go',
    command: `cloud := cloudemu.NewAWS()
ts := httptest.NewServer(awsserver.New(awsserver.Drivers{
    S3: cloud.S3, DynamoDB: cloud.DynamoDB,
}))
client := s3.NewFromConfig(cfg, func(o *s3.Options) {
    o.BaseEndpoint = aws.String(ts.URL)
})`,
  },
  {
    id: 'server',
    label: 'Standalone server',
    tagline: 'Any language, long-lived',
    blurb:
      'Run one long-lived process and point any SDK — in any language — at the printed endpoints.',
    languages: 'Any language',
    lang: 'bash',
    command: `go run ./cmd/cloudemu serve
#   AWS     http://127.0.0.1:4566
#   Azure   https://127.0.0.1:4568
#   GCP     http://127.0.0.1:4569
#   K8s     https://127.0.0.1:4570
#   OCI     http://127.0.0.1:4571`,
  },
  {
    id: 'docker',
    label: 'Docker',
    tagline: 'One command, no Go toolchain',
    blurb:
      'Pull the published image and run it anywhere Docker runs. Great for CI and polyglot stacks.',
    languages: 'Any language',
    lang: 'bash',
    command: `docker run --rm \\
  -p 4566:4566 -p 4568:4568 -p 4569:4569 -p 4570:4570 -p 4571:4571 \\
  ghcr.io/stackshy/cloudemu:latest`,
  },
];
