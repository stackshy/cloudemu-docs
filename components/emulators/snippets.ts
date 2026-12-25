import type { Snippet } from '@/data/emulator-details';
import type { Emulator, Provider } from '@/lib/emulators';

/** The command that starts cloudemu with this cloud's port published. */
export function dockerCommand(provider: Provider): string {
  if (provider === 'oci') {
    // OCI is opt-in on the server, so it needs the providers flag.
    return 'docker run -p 4571:4571 cloudemu/cloudemu serve --host 0.0.0.0 --providers oci';
  }
  return 'docker run -p 4566-4570:4566-4570 cloudemu/cloudemu';
}

/** boto3 client name for an AWS CLI service name (they match except these). */
function boto3Name(cli: string): string {
  if (cli === 's3api') return 's3';
  if (cli === 'configservice') return 'config';
  return cli;
}

/** How to point an existing app at this service: configuration only. */
export function connectSnippets(e: Emulator): Snippet[] {
  if (e.details?.connect) return e.details.connect.snippets;
  switch (e.provider) {
    case 'aws': {
      const out: Snippet[] = [
        {
          label: 'ENV',
          code: [
            'export AWS_ENDPOINT_URL=http://127.0.0.1:4566',
            'export AWS_ACCESS_KEY_ID=test',
            'export AWS_SECRET_ACCESS_KEY=test',
            'export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1',
          ].join('\n'),
        },
      ];
      if (e.awsCli) {
        const cli = e.awsCli.split(' ')[0];
        out.push({ label: 'AWS CLI', code: `aws ${e.awsCli}` });
        out.push({
          label: 'PYTHON',
          code: `import boto3\n\n# boto3 reads AWS_ENDPOINT_URL, so this is your normal client\nclient = boto3.client("${boto3Name(cli)}")`,
        });
      }
      return out;
    }
    case 'azure':
      return [
        {
          label: 'GO',
          code: [
            '// Point the Azure SDK at cloudemu\'s Resource Manager endpoint.',
            'cloudCfg := cloud.Configuration{',
            '    Services: map[cloud.ServiceName]cloud.ServiceConfiguration{',
            '        cloud.ResourceManager: {',
            '            Endpoint: "https://127.0.0.1:4568",',
            '            Audience: "https://management.azure.com",',
            '        },',
            '    },',
            '}',
            'opts := &arm.ClientOptions{ClientOptions: azcore.ClientOptions{Cloud: cloudCfg}}',
          ].join('\n'),
        },
      ];
    case 'gcp':
      return [
        {
          label: 'GO',
          code: [
            '// Pass these options to a cloud.google.com/go client that uses REST.',
            'opts := []option.ClientOption{',
            '    option.WithEndpoint("http://127.0.0.1:4569"),',
            '    option.WithoutAuthentication(),',
            '}',
          ].join('\n'),
        },
      ];
    case 'oci':
      return [
        {
          label: 'GO',
          code: [
            '// Signatures are not verified, so a throwaway key works.',
            'cp := common.NewRawConfigurationProvider(',
            '    "ocid1.tenancy.oc1..aaaaaaaacloudemulocaltenancy", // also the root compartment',
            '    "ocid1.user.oc1..local", "us-ashburn-1", "aa:bb", privateKeyPEM, nil)',
            '',
            '// Every OCI service is on the same port: set Host on each client.',
            'client.Host = "http://127.0.0.1:4571"',
          ].join('\n'),
        },
      ];
  }
}

/** One sentence under the snippets, per cloud. */
export function connectNote(e: Emulator): string {
  if (e.details?.connect) return e.details.connect.note;
  switch (e.provider) {
    case 'aws':
      return 'AWS SDKs, the AWS CLI and the Terraform AWS provider read AWS_ENDPOINT_URL, so your code does not change. In production, leave it unset.';
    case 'azure':
      return 'Azure is served over HTTPS with a self-signed certificate. In other languages, set the Resource Manager endpoint (for example base_url in the Python SDK) to the same address.';
    case 'gcp':
      return 'In other languages, set the client\'s API endpoint to http://127.0.0.1:4569 and turn off authentication. cloudemu serves Google\'s REST APIs. If a client library uses gRPC by default, switch it to REST (transport="rest" in Python).';
    case 'oci':
      return 'In other languages, point the client\'s service endpoint at the same address (Python service_endpoint=, Java setEndpoint).';
  }
}
