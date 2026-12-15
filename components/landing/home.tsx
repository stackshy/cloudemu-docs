import { PRODUCT, STATS } from '@/lib/product';
import { SITE_URL } from '@/lib/seo';
import { CopyButton } from '@/components/code/copy-button';
import { GitHubMark } from '@/components/github-mark';
import { LogoMark } from '@/components/logo';
import { BookOpen, Mail, Scale } from 'lucide-react';
import { Reveal } from './reveal';
import { SdkToggle } from './sdk-toggle';
import { CollapseHero } from './collapse-hero';
import { MemoryGrid } from './memory-grid';
import { HorizontalReel } from './horizontal-reel';
import { ScrollProgress, CountUp } from './motion';

/**
 * The landing — the "Collapse" world. A server component: the shell and all
 * copy render on the server (SEO); the interactive islands (CollapseHero,
 * MemoryGrid, CountUp, ScrollProgress, Reveal) hydrate on top.
 */

/* Services shown in the coverage ticker — illustrative names cloudemu covers. */
const TICKER = [
  'S3', 'EC2', 'DynamoDB', 'Lambda', 'VPC', 'Route 53', 'SQS', 'SNS', 'KMS', 'RDS', 'ECS', 'EKS',
  'Athena', 'Glue', 'Step Functions', 'Global Accelerator', 'Cognito',
  'Blob Storage', 'Cosmos DB', 'Functions', 'Key Vault', 'Service Bus', 'AKS',
  'Data Factory', 'Front Door', 'Azure Firewall', 'SignalR',
  'GCS', 'Firestore', 'Pub/Sub', 'GKE', 'Cloud Run', 'BigQuery',
  'Spanner', 'Dataproc', 'Cloud Composer', 'Bigtable',
  'OCI Object Storage', 'VCN', 'OCI NoSQL', 'OCI Vault', 'OCI Notifications',
];

/* Compact one-liners per run mode for the §05 cards. */
const WAY_SNIPPETS: Record<string, { p: string; rest: string; em?: string; tail?: string }> = {
  server: { p: '$ ', rest: 'docker run -p 4566:4566 ', em: 'cloudemu' },
  'in-process': { p: 'ts := ', rest: 'httptest.', em: 'NewServer', tail: '(…)' },
  library: { p: 'cloud := ', rest: 'cloudemu.', em: 'NewAWS', tail: '()' },
};

function Machine() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px]">
        <div className="cl-machine">
          <div>
            <Reveal><div className="cl-k">01 — the machine</div></Reveal>
            <Reveal delay={0.05}>
              <h2 className="cl-h2 mt-3.5">Every resource is <span className="em">live in RAM</span>, on the real wire.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="cl-lead">
                The collapse isn&apos;t marketing — it&apos;s the architecture. Each bucket, instance and
                table you create is a struct in an in-memory store, reachable over the actual cloud wire
                protocols. That&apos;s why it answers in single-digit milliseconds.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.1}><MemoryGrid /></Reveal>
        </div>
      </div>
    </section>
  );
}

function Integrate() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px]">
        <Reveal><div className="cl-k">02 — integrate</div></Reveal>
        <Reveal delay={0.05}>
          <h2 className="cl-h2 mt-3.5">Wire it into a <span className="em">running app</span>. One endpoint override.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="cl-lead">
            To integrate cloudemu with an existing app, run it in <strong>server mode</strong> and point your SDK&apos;s
            endpoint at it. That exercises your real code path end to end — no throwaway test harness, no code changes
            beyond the one endpoint.
          </p>
        </Reveal>

        <Reveal>
          <div className="cl-way mt-11">
            <div className="n">SERVER MODE · INTEGRATION / E2E</div>
            <h3>Run it, point real code at it</h3>
            <p>Start the binary or Docker image and aim your already-running app, CLI, or SDK — any language — at the printed endpoints. The real wire path runs end to end, exactly as production would.</p>
            <pre><span className="p">$ </span>docker run -p 4566:4566 -p 4568:4568 -p 4569:4569 -p 4571:4571 ghcr.io/stackshy/<span className="em">cloudemu</span></pre>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <p className="cl-aside">
            <span className="arw">↳</span> Writing Go unit tests <em>inside</em> cloudemu-aware code? Skip the server and take an in-process
            handle — <code>cloud := cloudemu.NewAWS()</code>. That&apos;s the library path, not how you wire an existing app.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div style={{ marginTop: 40 }}>
            <div className="cl-k">The one change your app needs</div>
            <p className="cl-lead" style={{ marginTop: 12, maxWidth: '70ch' }}>
              <strong>Override the SDK endpoint.</strong> Production points at the real cloud; in front of cloudemu you flip
              one endpoint — every SDK exposes the same seam, nothing else changes.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <SdkToggle />
        </Reveal>
      </div>
    </section>
  );
}

function Coverage() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px]">
        <Reveal><div className="cl-k">03 — coverage</div></Reveal>
        <Reveal delay={0.05}><h2 className="cl-h2 mt-3.5">One binary. <span className="em">Four clouds.</span></h2></Reveal>
        <div className="cl-stats">
          <Reveal><div className="cl-stat"><div className="v"><CountUp to={STATS.sdkCompatServices} className="em" /></div><div className="l">services emulated</div></div></Reveal>
          <Reveal delay={0.05}><div className="cl-stat"><div className="v"><CountUp to={STATS.clouds} /></div><div className="l">clouds · {PRODUCT.providers.join(' ')}</div></div></Reveal>
          <Reveal delay={0.1}><div className="cl-stat"><div className="v"><CountUp to={10} prefix="~" className="em" /></div><div className="l">ms per call</div></div></Reveal>
          <Reveal delay={0.15}><div className="cl-stat"><div className="v"><CountUp to={0} /></div><div className="l">accounts · bills · setup</div></div></Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="cl-ticker">
            <div className="cl-track">
              {[0, 1].map((r) => (
                <span key={r}>{TICKER.map((s) => (<span key={s}>{s} <b>·</b> </span>))}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function RealWork() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px]">
        <Reveal><div className="cl-k">04 — real work</div></Reveal>
        <Reveal delay={0.05}><h2 className="cl-h2 mt-3.5">Not just mocks. <span className="em">Real backends.</span></h2></Reveal>
        <Reveal delay={0.1}>
          <p className="cl-lead">
            The in-memory default stays instant and dependency-free. When a test needs the real thing,
            opt in — and point real Infrastructure-as-Code straight at it.
          </p>
        </Reveal>
        <div className="mt-11 grid grid-cols-1 gap-[18px] md:grid-cols-2">
          <Reveal>
            <div className="cl-way">
              <div className="n">OPT-IN / REAL DATA PLANE</div>
              <h3>Real engines</h3>
              <p>Opt in per engine and the resource does the real thing: Lambda runs your Python or Node code, ElastiCache speaks Redis, RDS runs SQL, VMs and containers run in Docker. Everything else stays in memory.</p>
              <pre><span className="p">$ </span>docker run ghcr.io/stackshy/cloudemu:<span className="em">engines</span> --all-real</pre>
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="cl-way">
              <div className="n">IaC / VERIFIED IN CI</div>
              <h3>Terraform &amp; OpenTofu</h3>
              <p>Real <code>apply</code> / <code>plan</code> / <code>destroy</code> against cloudemu, proven idempotent in CI. The <code>cloudemu-tf</code> wrapper needs only an empty provider block.</p>
              <pre><span className="p">$ </span>cloudemu-tf <span className="em">apply</span></pre>
            </div>
          </Reveal>
          <Reveal>
            <div className="cl-way">
              <div className="n">OPT-IN / AUTH</div>
              <h3>Auth &amp; IAM</h3>
              <p>Off by default, so any credentials work. Turn it on and AWS checks SigV4 signatures and authorizes every call against your IAM policies, explicit denies included. Azure checks bearer tokens.</p>
              <pre><span className="p">$ </span>cloudemu serve <span className="em">--enforce-auth</span></pre>
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="cl-way">
              <div className="n">TESTING / RECORD &amp; REPLAY</div>
              <h3>Record and replay</h3>
              <p>Record a session's wire traffic to a cassette file, then replay the same responses later with no backend. Add <code>--latency</code> to slow every call and test your timeouts.</p>
              <pre><span className="p">$ </span>cloudemu serve <span className="em">--vcr record</span> --vcr-cassette run.json</pre>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="cl-persist">
            <div>
              <div className="n">SNAPSHOT / RESTORE · OPT-IN</div>
              <h3>Freeze the whole cloud. Bring it back.</h3>
              <p>
                Snapshot cloudemu&apos;s entire state — across AWS, Azure, GCP and OCI — to one file, then restore it
                identity-preserving: every ARN, resource ID and cross-reference survives. Seed a baseline, branch from it,
                reset in an instant. The in-memory default stays ephemeral; persistence is opt-in.
              </p>
            </div>
            <pre><span className="p">$ </span>cloudemu snapshot <span className="em">save</span> state.json</pre>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Ways() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px]">
        <Reveal><div className="cl-k">05 — three ways to run it</div></Reveal>
        <Reveal delay={0.05}><h2 className="cl-h2 mt-3.5">Point <span className="em">real code</span> at it.</h2></Reveal>
        <div className="cl-ways">
          {PRODUCT_WAYS.map((w, i) => {
            const s = WAY_SNIPPETS[w.id];
            return (
              <Reveal key={w.id} delay={i * 0.06}>
                <div className="cl-way">
                  <div className="n">0{i + 1} / {w.kicker}</div>
                  <h3>{w.label}</h3>
                  <p>{w.blurb}</p>
                  <pre><span className="p">{s.p}</span>{s.rest}{s.em && <span className="em">{s.em}</span>}{s.tail}</pre>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* Card copy for §05, derived from RUN_MODES ids. */
const PRODUCT_WAYS = [
  { id: 'server', kicker: 'SERVER', label: 'Standalone / Docker', blurb: 'A long-lived local cloud. Point any app, CLI or SDK — any language — at it. The default for integration & E2E.' },
  { id: 'in-process', kicker: 'SDK-COMPAT', label: 'In-process HTTP', blurb: 'Wrap it in httptest and aim real SDK clients straight at the handle — for Go tests.' },
  { id: 'library', kicker: 'LIBRARY', label: 'Typed Go API', blurb: 'Skip the wire entirely — call the in-memory drivers directly in unit tests.' },
] as const;

function Colophon() {
  return (
    <section className="cl-sec">
      <div className="mx-auto max-w-[1180px] text-center">
        <Reveal><div className="cl-k">06 — power on</div></Reveal>
        <Reveal delay={0.05}>
          <h2 className="cl-h2 mx-auto mt-3.5 max-w-[18ch] text-center">Bring a cloud up in <span className="em">one line</span>.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="cl-lead mx-auto text-center">
            Run it once, set your SDK endpoint, and develop against AWS, Azure, GCP, OCI and Kubernetes
            locally. No cloud account, no bill, and your code doesn't change.
          </p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mx-auto mt-8 inline-flex items-center gap-3 rounded-[10px] border border-line-2 bg-surface py-2.5 pl-4 pr-2.5 font-mono text-[13.5px]">
            <span className="text-accent">$</span>
            <span>{PRODUCT.install}</span>
            <CopyButton text={PRODUCT.install} />
          </div>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a className="cl-btn-p" href="/docs/quick-start">Quick start →</a>
            <a className="cl-btn-s" href={PRODUCT.repo} target="_blank" rel="noreferrer"><GitHubMark />GitHub</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Foot() {
  // Every footer link is icon + text, so the labels line up in one column.
  const link = 'inline-flex items-center gap-2 text-ink-2 transition-colors hover:text-ink';
  const icon = 'size-3.5 shrink-0 text-ink-3';
  // Same small uppercase mono label the landing sections use (.cl-k).
  const label = 'mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3';

  return (
    <footer className="border-t border-line text-[13px] text-ink-3">
      <div className="mx-auto grid max-w-[1180px] gap-x-12 gap-y-8 px-[clamp(26px,6vw,90px)] py-10 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <a href="/" aria-label="cloudemu home" className="inline-flex text-ink [font-family:var(--font-display)]">
            <LogoMark />
          </a>
          {/* The brand slogan, set like the logo lockup: small spaced mono caps. */}
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
            The cloud, in memory
          </p>
        </div>

        <div>
          <p className={label}>Contact</p>
          <a className={link} href={`mailto:${PRODUCT.email}`}>
            <Mail aria-hidden className={icon} />
            {PRODUCT.email}
          </a>
        </div>

        <div>
          <p className={label}>Project</p>
          <div className="flex flex-col gap-2">
            <a className={link} href="/docs">
              <BookOpen aria-hidden className={icon} />
              Docs
            </a>
            <a className={link} href="/compare">
              <Scale aria-hidden className={icon} />
              Compare
            </a>
            <a className={link} href={PRODUCT.repo} target="_blank" rel="noreferrer">
              <GitHubMark className={icon} />
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-[clamp(26px,6vw,90px)] font-mono text-[11px]">
        <p className="border-t border-line py-4">
          {PRODUCT.license} licensed · {SITE_URL.replace(/^https?:\/\//, '')}
        </p>
      </div>
    </footer>
  );
}

export function Home() {
  return (
    <main className="cl-landing w-full">
      <ScrollProgress />
      <CollapseHero />
      <Machine />
      <Integrate />
      <HorizontalReel />
      <Coverage />
      <RealWork />
      <Ways />
      <Colophon />
      <Foot />
    </main>
  );
}

export default Home;
