import { source } from '@/lib/source';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

/**
 * /llms.txt — a curated map of the docs for AI coding assistants.
 * (Not an SEO ranking signal; the one place it genuinely helps is dev docs.)
 */
export function GET() {
  const pages = source.getPages();
  const docLines = pages
    .map((p) => {
      const d = p.data as { title: string; description?: string };
      return `- [${d.title}](${SITE_URL}${p.url})${d.description ? `: ${d.description}` : ''}`;
    })
    .join('\n');

  const body = `# cloudemu

> A real emulator of AWS, Azure, GCP, and OCI that lives in memory. Point real code, SDKs, or CLIs at it — any language, ~10 ms a call, no cloud accounts, no bills.

cloudemu speaks the real cloud wire protocols, so unmodified apps, SDKs (any language), and CLIs run against an in-memory backend — in-process, as a standalone server, or in Docker.

## Integrating cloudemu into an existing app
Run it in server mode and point your running app's SDK endpoint at it. Start the server (\`docker run -p 4566-4570:4566-4570 ghcr.io/stackshy/cloudemu\`, or \`cloudemu serve\`; OCI is opt-in: add \`-p 4571:4571\` and \`serve --host 0.0.0.0 --providers aws,azure,gcp,oci\`), then override the endpoint: AWS \`AWS_ENDPOINT_URL\` env or \`o.BaseEndpoint\`; GCP \`option.WithEndpoint(...)\` + \`option.WithoutAuthentication()\`; Azure ARM endpoint/host override; OCI the client's \`Host\` (\`http://127.0.0.1:4571\`). Your real code path then exercises cloudemu end-to-end; production points at the real cloud, code unchanged. The in-process httptest path is for Go unit tests written inside cloudemu-aware code. Do not create a \`_test.go\` file or import the cloudemu Go module to integrate an app.

## Features
- Service integrations run in server mode: S3 notifications, SNS fan-out, EventBridge rules and API destinations, Lambda event sources, Step Functions (ASL), API Gateway REST to Lambda, CloudFormation stacks, CloudWatch alarms, Azure Event Grid, GCP Pub/Sub push and function triggers: ${SITE_URL}/docs/service-integrations
- Auth and IAM (opt-in, \`--enforce-auth\`): AWS SigV4 verification and IAM policy authorization, Azure bearer-token checks; GCP/OCI unchecked: ${SITE_URL}/docs/security
- Real engines (opt-in, \`ghcr.io/stackshy/cloudemu:engines\`): Lambda/Functions run real Python or Node code, Redis, Postgres/MySQL, Docker containers, on-disk object storage: ${SITE_URL}/docs/real-engines
- Also: persistence with rewind/fork, seed fixtures (\`--init-dir\`), record/replay (\`--vcr\`), \`--latency\`, \`--async-settle\`, audit trails, isolated regions, \`cloudemu net\` and \`cloudemu cost\`: ${SITE_URL}/docs/cli
- Comparisons with LocalStack, Floci, Moto, Azurite and the gcloud emulators: ${SITE_URL}/compare

## Emulators
One page per emulated service, with the start command, SDK setup and supported operations: ${SITE_URL}/emulators (AWS: ${SITE_URL}/emulators/aws, Azure: ${SITE_URL}/emulators/azure, GCP: ${SITE_URL}/emulators/gcp, OCI: ${SITE_URL}/emulators/oci).

## Documentation
${docLines}

## More
- [Changelog](${SITE_URL}/changelog): every release, newest first.
- [Blog](${SITE_URL}/blog): design notes and internals.
- [Source](https://github.com/stackshy/cloudemu): the Go source and issue tracker.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
