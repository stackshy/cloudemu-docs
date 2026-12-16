'use client';

import { useEffect, useState } from 'react';
import { PRODUCT } from '@/lib/product';

// Public, CORS-enabled, unauthenticated (rate limited per visitor IP).
const API =
  'https://api.github.com/repos/stackshy/cloudemu/issues?labels=good%20first%20issue&state=open&per_page=100';
const LABEL_URL = `${PRODUCT.repo}/labels/good%20first%20issue`;
const GUIDE_URL = `${PRODUCT.repo}/blob/development/CONTRIBUTING.md`;
const HELP_URL = `${PRODUCT.repo}/discussions/1860`;
const SHOWN = 5;

const CLOUDS: Array<[string, string]> = [
  ['aws', 'AWS'],
  ['azure', 'Azure'],
  ['gcp', 'GCP'],
  ['oci', 'OCI'],
  ['documentation', 'Docs'],
];

interface Issue {
  number: number;
  title: string;
  url: string;
  cloud: string | null;
}

interface RawIssue {
  number: number;
  title: string;
  html_url: string;
  pull_request?: unknown;
  labels: Array<{ name: string }>;
}

function cloudOf(labels: Array<{ name: string }>): string | null {
  const names = labels.map((l) => l.name.toLowerCase());
  const hit = CLOUDS.find(([key]) => names.includes(key));
  return hit ? hit[1] : null;
}

function useGoodFirstIssues(): Issue[] | null {
  const [issues, setIssues] = useState<Issue[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: unknown) => {
        if (!alive || !Array.isArray(data)) return;
        setIssues(
          (data as RawIssue[])
            .filter((i) => !i.pull_request)
            .map((i) => ({ number: i.number, title: i.title, url: i.html_url, cloud: cloudOf(i.labels) })),
        );
      })
      .catch(() => {
        /* offline or rate-limited: the buttons still link to the full list */
      });
    return () => {
      alive = false;
    };
  }, []);
  return issues;
}

const STEPS = [
  { n: '1', title: 'Pick an issue', body: 'Each one names the file to change, has a repro and links the cloud docs.' },
  { n: '2', title: 'Claim it', body: 'Comment on the issue so two people don’t work on the same thing.' },
  { n: '3', title: 'Open a PR', body: 'Fix it, add a test and open a PR against development.' },
];

export function StartContributing() {
  const issues = useGoodFirstIssues();
  const count = issues?.length;

  return (
    <section className="sc-wrap" aria-labelledby="start-contributing">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">Join them</span>
      <h2
        id="start-contributing"
        className="font-serif mt-3 text-[clamp(28px,4.5vw,44px)] font-extrabold leading-[1] tracking-[-0.02em] text-ink"
      >
        Start contributing
      </h2>
      <p className="mt-4 max-w-[56ch] text-[17px] leading-[1.6] text-ink-2">
        Your name goes on this wall after your first merged PR.
        {count ? (
          <>
            {' '}
            There {count === 1 ? 'is' : 'are'} <b className="font-semibold text-ink">{count}</b> beginner{' '}
            {count === 1 ? 'issue' : 'issues'} open right now.
          </>
        ) : null}
      </p>

      <ol className="sc-steps">
        {STEPS.map((s) => (
          <li key={s.n} className="sc-step">
            <span className="sc-num">{s.n}</span>
            <span className="sc-step-title">{s.title}</span>
            <span className="sc-step-body">{s.body}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a className="cl-btn-p" href={LABEL_URL} target="_blank" rel="noreferrer">
          Browse good first issues →
        </a>
        <a className="cl-btn-s" href={GUIDE_URL} target="_blank" rel="noreferrer">
          Read the guide
        </a>
        <a className="cl-btn-s" href={HELP_URL} target="_blank" rel="noreferrer">
          Ask a question
        </a>
      </div>

      {issues && issues.length > 0 && (
        <div className="sc-list">
          <span className="sc-list-label">Open now</span>
          <ul>
            {issues.slice(0, SHOWN).map((i) => (
              <li key={i.number}>
                <a href={i.url} target="_blank" rel="noreferrer" className="sc-issue">
                  <span className="sc-issue-num">#{i.number}</span>
                  <span className="sc-issue-title">{i.title}</span>
                  {i.cloud && <span className="sc-issue-cloud">{i.cloud}</span>}
                </a>
              </li>
            ))}
          </ul>
          {issues.length > SHOWN && (
            <a className="sc-all" href={LABEL_URL} target="_blank" rel="noreferrer">
              See all {issues.length} →
            </a>
          )}
        </div>
      )}
    </section>
  );
}
