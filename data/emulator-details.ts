// Hand-written content for single emulator pages, keyed by "provider/slug".
// Every snippet was run against cloudemu/cloudemu:2.16.0 with the current
// client library, and every entry in `missing` was tried and failed there. Run
// them again before changing one.

export type Snippet = { label: string; code: string };

export type EmulatorDetails = {
  description: string;
  intro: string;
  /** Replaces the cloud's general snippets and the note under them. */
  connect?: { text: string; snippets: Snippet[]; note: string };
  example: { text: string; snippets: Snippet[]; output?: string };
  /** What does not work, so nobody finds out halfway through. */
  missing: string[];
  faq: { q: string; a: string }[];
  links?: { label: string; href: string }[];
};

export const EMULATOR_DETAILS: Record<string, EmulatorDetails> = {
  'aws/s3': {
    description:
      'Run an S3 emulator in Docker and use it with boto3, the AWS CLI or any AWS SDK. Buckets, versioning, multipart uploads and presigned URLs, without an AWS account.',
    intro:
      'An S3 you can run on your laptop or in CI. Buckets, objects, versioning, multipart uploads, lifecycle rules and presigned URLs work with the normal AWS SDKs and the AWS CLI.',
    example: {
      text: 'With the variables above set, this uploads a file, lists the bucket and downloads the file through a presigned URL.',
      snippets: [
        {
          label: 'PYTHON',
          code: `import boto3
from urllib.request import urlopen

s3 = boto3.client("s3")

s3.create_bucket(Bucket="photos")
s3.put_object(Bucket="photos", Key="cat.txt", Body=b"meow")

print([o["Key"] for o in s3.list_objects_v2(Bucket="photos")["Contents"]])

url = s3.generate_presigned_url(
    "get_object", Params={"Bucket": "photos", "Key": "cat.txt"}, ExpiresIn=60
)
print(urlopen(url).read())`,
        },
      ],
      output: `['cat.txt']\nb'meow'`,
    },
    missing: ['S3 Select (SelectObjectContent) returns MethodNotAllowed.'],
    faq: [
      {
        q: 'How do I run S3 locally with Docker?',
        a: 'Run "docker run -p 4566-4570:4566-4570 cloudemu/cloudemu", set AWS_ENDPOINT_URL to http://127.0.0.1:4566 and use any test credentials. The AWS SDKs and the AWS CLI then talk to the local S3.',
      },
      {
        q: 'Do presigned URLs work?',
        a: 'Yes. The SDK creates them for the local address, and you can open them with any HTTP client while the container runs.',
      },
      {
        q: 'Are my files kept after a restart?',
        a: 'Not by default, everything is in memory. Start cloudemu with --persist and --state-file to save the state to a file. The S3 guide shows the full Docker command.',
      },
      {
        q: 'Do I need path-style addressing?',
        a: 'With boto3 and an IP address as the endpoint, no. If another client looks up a host name like photos.localhost and fails, turn on path-style (forcePathStyle: true in JavaScript, UsePathStyle in Go).',
      },
    ],
    links: [{ label: 'Guide: run S3 locally with Docker', href: '/docs/how-to/run-s3-locally-with-docker' }],
  },
  'aws/dynamodb': {
    description:
      'Run a DynamoDB emulator in Docker and use it with boto3, the AWS CLI or any AWS SDK. Queries, indexes, conditional writes, transactions, TTL and streams.',
    intro:
      'A DynamoDB for local development and tests. Tables, secondary indexes, conditional writes, transactions, TTL and streams work with the normal AWS SDKs and the AWS CLI.',
    example: {
      text: 'With the variables above set, this creates a table with an index, queries both, and shows a conditional write being refused.',
      snippets: [
        {
          label: 'PYTHON',
          code: `import boto3
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError

table = boto3.resource("dynamodb").create_table(
    TableName="orders",
    KeySchema=[
        {"AttributeName": "customer", "KeyType": "HASH"},
        {"AttributeName": "id", "KeyType": "RANGE"},
    ],
    AttributeDefinitions=[
        {"AttributeName": "customer", "AttributeType": "S"},
        {"AttributeName": "id", "AttributeType": "S"},
        {"AttributeName": "status", "AttributeType": "S"},
    ],
    GlobalSecondaryIndexes=[{
        "IndexName": "by-status",
        "KeySchema": [{"AttributeName": "status", "KeyType": "HASH"}],
        "Projection": {"ProjectionType": "ALL"},
    }],
    BillingMode="PAY_PER_REQUEST",
)
table.wait_until_exists()

table.put_item(Item={"customer": "ana", "id": "1", "status": "open"})
table.put_item(Item={"customer": "ana", "id": "2", "status": "paid"})

print(table.query(KeyConditionExpression=Key("customer").eq("ana"))["Count"])

open_orders = table.query(
    IndexName="by-status", KeyConditionExpression=Key("status").eq("open")
)
print([o["id"] for o in open_orders["Items"]])

try:
    table.put_item(
        Item={"customer": "ana", "id": "1"},
        ConditionExpression="attribute_not_exists(id)",
    )
except ClientError as e:
    print(e.response["Error"]["Code"])`,
        },
      ],
      output: `2\n['1']\nConditionalCheckFailedException`,
    },
    missing: ['PartiQL (ExecuteStatement) returns UnknownOperationException.'],
    faq: [
      {
        q: 'How do I run DynamoDB locally with Docker?',
        a: 'Run "docker run -p 4566-4570:4566-4570 cloudemu/cloudemu", set AWS_ENDPOINT_URL to http://127.0.0.1:4566 and use any test credentials. Your DynamoDB client needs no other change.',
      },
      {
        q: 'How is this different from DynamoDB Local?',
        a: 'DynamoDB Local is made by AWS and covers DynamoDB only, including PartiQL. cloudemu runs DynamoDB next to S3, SQS, Lambda and the other services your app may use, on one port.',
      },
      {
        q: 'Do secondary indexes and transactions work?',
        a: 'Yes. You can query global secondary indexes, and TransactWriteItems and TransactGetItems work.',
      },
      {
        q: 'Is my data kept after a restart?',
        a: 'Not by default, everything is in memory. Start cloudemu with --persist and --state-file to save the state to a file. The guide linked below shows the full Docker command for S3, and it saves DynamoDB tables as well.',
      },
    ],
    links: [{ label: 'Guide: run S3 locally with Docker, with persistence', href: '/docs/how-to/run-s3-locally-with-docker' }],
  },
  'azure/key-vault': {
    description:
      'Run an Azure Key Vault emulator in Docker and use it with the Azure SDKs. Secrets, versions, soft delete, keys and certificates, without an Azure subscription.',
    intro:
      'A Key Vault for local development and tests, since we found no official emulator from Microsoft. It stores secrets with versions and soft delete, plus keys and certificates. The Azure SDK clients talk to it over HTTPS.',
    connect: {
      text: 'Your app keeps the Azure SDK. When you run it locally, create the client with the local vault URL and a fixed token.',
      snippets: [
        {
          label: 'PYTHON',
          code: `from azure.core.credentials import AccessToken
from azure.keyvault.secrets import SecretClient


class LocalCredential:
    def get_token(self, *scopes, **kwargs):
        return AccessToken("local", 4102444800)


client = SecretClient(
    vault_url="https://localhost:4568/local",
    credential=LocalCredential(),
    verify_challenge_resource=False,
    connection_verify=False,
)`,
        },
        {
          label: 'NODE',
          code: `// Run with NODE_TLS_REJECT_UNAUTHORIZED=0, for local use only.
import { SecretClient } from "@azure/keyvault-secrets";

const credential = {
  getToken: async () => ({ token: "local", expiresOnTimestamp: Date.now() + 3600_000 }),
};

const client = new SecretClient("https://localhost:4568/local", credential, {
  disableChallengeResourceVerification: true,
});`,
        },
      ],
      note: 'The first part of the path is the vault name, "local" here. Pick any name; each one is a separate vault and you don\'t have to create it first. The credential returns a fixed token because no Azure login is involved, and the certificate is self-signed, so these clients skip the TLS check. You can also add the certificate to the ones your client trusts.',
    },
    example: {
      text: 'With the Python client from above, this stores two versions of a secret and reads the latest one.',
      snippets: [
        {
          label: 'PYTHON',
          code: `client.set_secret("db-password", "first")
client.set_secret("db-password", "second")

print(client.get_secret("db-password").value)
print(len(list(client.list_properties_of_secret_versions("db-password"))))`,
        },
      ],
      output: `second\n2`,
    },
    missing: [
      'Changing the properties of a secret without naming its version (update_secret_properties("db-password", enabled=False)) returns BadRequest.',
      'begin_create_certificate(...).result() returns None in Python. The certificate is created, so read it with get_certificate().',
      'Access policies and role assignments are not checked. Any token is accepted.',
    ],
    faq: [
      {
        q: 'Is there an official Azure Key Vault emulator?',
        a: 'We found none from Microsoft. Azurite covers Storage only.',
      },
      {
        q: 'How do I run Key Vault locally with Docker?',
        a: 'Run "docker run -p 4566-4570:4566-4570 cloudemu/cloudemu" and use https://localhost:4568/<vault name> as the vault URL.',
      },
      {
        q: 'Can I use DefaultAzureCredential?',
        a: 'It needs a real Azure login, so use a small credential class that returns a fixed token when you run locally, as shown above.',
      },
      {
        q: 'Does soft delete work?',
        a: 'Yes. A deleted secret can no longer be read, and you can recover it.',
      },
    ],
    links: [
      { label: 'Guide: run Azure Key Vault locally', href: '/docs/how-to/run-azure-key-vault-locally' },
      { label: 'Azurite and the other Azure emulators compared', href: '/compare/azurite' },
    ],
  },
  'gcp/bigquery': {
    description:
      'Test code and Terraform that manage BigQuery datasets, tables and schemas on your machine. What the cloudemu BigQuery emulator covers, and when you need a different one.',
    intro:
      'For code and Terraform that create and change BigQuery datasets, tables and schemas. It does not store rows or run SQL yet, so it is not the right tool for testing queries.',
    connect: {
      text: 'Your app keeps the BigQuery client. When you run it locally, create it with the local endpoint and without credentials.',
      snippets: [
        {
          label: 'PYTHON',
          code: `from google.api_core.client_options import ClientOptions
from google.auth.credentials import AnonymousCredentials
from google.cloud import bigquery

client = bigquery.Client(
    project="cloudemu-local",
    credentials=AnonymousCredentials(),
    client_options=ClientOptions(api_endpoint="http://127.0.0.1:4569"),
)`,
        },
      ],
      note: 'Other languages work the same way: set the API endpoint to http://127.0.0.1:4569 and turn off authentication. cloudemu-local is the project cloudemu starts with; --project-id sets another name.',
    },
    example: {
      text: 'This creates a dataset and a table, then reads the schema back.',
      snippets: [
        {
          label: 'PYTHON',
          code: `client.create_dataset("shop")
client.create_table(bigquery.Table("cloudemu-local.shop.orders", schema=[
    bigquery.SchemaField("id", "STRING", mode="REQUIRED"),
    bigquery.SchemaField("total", "NUMERIC"),
]))

for table in client.list_tables("shop"):
    print(table.table_id, [f.name for f in client.get_table(table).schema])`,
        },
      ],
      output: `orders ['id', 'total']`,
    },
    missing: [
      'SQL. client.query() returns 405.',
      'Rows. insert_rows_json(), load jobs and list_rows() all return an error, so tables have a schema but no data.',
    ],
    faq: [
      {
        q: 'Can I run BigQuery SQL locally?',
        a: 'Not with cloudemu. The open source project goccy/bigquery-emulator runs queries locally.',
      },
      {
        q: 'What is this emulator useful for, then?',
        a: 'For testing scripts, Terraform and services that create datasets and tables or change a schema, next to Cloud Storage and the other GCP services cloudemu runs.',
      },
      {
        q: 'Does Google offer a BigQuery emulator?',
        a: 'It is not in the list of emulators that come with the gcloud CLI. That list has Pub/Sub, Firestore, Datastore, Bigtable and Spanner.',
      },
    ],
    links: [
      { label: 'Test BigQuery tables locally: a guide with Python and Terraform', href: '/docs/how-to/test-bigquery-tables-locally' },
      { label: 'goccy/bigquery-emulator, for running SQL', href: 'https://github.com/goccy/bigquery-emulator' },
      { label: 'The gcloud emulators and cloudemu compared', href: '/compare/gcloud-emulators' },
    ],
  },
  'gcp/firestore': {
    description:
      'Run a Firestore emulator in Docker without Java or the gcloud CLI. How to connect from Node and Go, what works over REST, and when to use Google\'s own emulator.',
    intro:
      'A Firestore for local development that needs neither Java nor the gcloud CLI. It speaks Firestore\'s REST API, so clients have to use REST instead of gRPC. Node and Go have a setting for that.',
    connect: {
      text: 'Your app keeps the Firestore client. When you run it locally, create it with the local address, REST turned on and no login.',
      snippets: [
        {
          label: 'NODE',
          code: `import { Firestore } from "@google-cloud/firestore";
import { PassThroughClient } from "google-auth-library";

const db = new Firestore({
  projectId: "cloudemu-local",
  host: "127.0.0.1:4569",
  ssl: false,
  preferRest: true,
  authClient: new PassThroughClient(),
});`,
        },
        {
          label: 'GO',
          code: `db, err := firestore.NewRESTClient(ctx, "cloudemu-local",
    option.WithEndpoint("http://127.0.0.1:4569"),
    option.WithoutAuthentication(),
)`,
        },
      ],
      note: 'FIRESTORE_EMULATOR_HOST does not work here, because clients that read it connect over gRPC.',
    },
    example: {
      text: 'With the Node client from above, this writes two documents and queries them.',
      snippets: [
        {
          label: 'NODE',
          code: `const users = db.collection("users");
await users.doc("ana").set({ name: "Ana", plan: "pro" });
await users.doc("ben").set({ name: "Ben", plan: "free" });

const pro = await users.where("plan", "==", "pro").get();
console.log(pro.docs.map((doc) => doc.data()));`,
        },
      ],
      output: `[ { name: 'Ana', plan: 'pro' } ]`,
    },
    missing: [
      'gRPC. The normal Python client (firestore.Client) uses it, so it can\'t connect.',
      'Real-time listeners (onSnapshot). They need gRPC and never fire.',
      'Transactions that read and then write in the Node client. They fail with "Transaction ID was missing".',
      'BulkWriter and recursiveDelete() in the Node client. Use db.batch() instead.',
      'Security rules are not evaluated.',
    ],
    faq: [
      {
        q: 'How is this different from Google\'s Firestore emulator?',
        a: 'Google\'s emulator speaks gRPC, so every Firestore client connects to it, and it can test security rules as part of the Firebase Emulator Suite. It needs Java. Use it if Firestore is all you need. cloudemu runs Firestore next to Cloud Storage, IAM and other GCP, AWS and Azure services in one container.',
      },
      {
        q: 'How do I run Firestore locally with Docker?',
        a: 'Run "docker run -p 4566-4570:4566-4570 cloudemu/cloudemu" and connect a REST client to 127.0.0.1:4569, as shown above.',
      },
      {
        q: 'Do queries and batched writes work?',
        a: 'Yes. Filters, ordering, limits, count() and db.batch() work.',
      },
    ],
    links: [
      { label: 'Google\'s Firestore emulator', href: 'https://cloud.google.com/firestore/docs/emulator' },
      { label: 'The gcloud emulators and cloudemu compared', href: '/compare/gcloud-emulators' },
    ],
  },
};
