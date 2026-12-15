import type { CoverageOperation } from '@/lib/coverage.generated';
import { InlineMd } from './inline-md';

/** How many operation names show before the rest fold away. */
const VISIBLE_OPS = 24;

function OpGrid({ ops }: { ops: CoverageOperation[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
      {ops.map((op) => (
        <li key={op.name} title={op.doc} className="font-mono text-[12px] leading-6 text-ink-2 [overflow-wrap:anywhere]">
          {op.name}
        </li>
      ))}
    </ul>
  );
}

/**
 * The supported operations. Long lists show the first few and fold the rest
 * into a native <details>, so the page stays short and crawlers still read
 * every name.
 */
export function OperationList({ operations }: { operations: CoverageOperation[] }) {
  if (operations.length <= VISIBLE_OPS) return <OpGrid ops={operations} />;

  return (
    <>
      <OpGrid ops={operations.slice(0, VISIBLE_OPS)} />
      <details className="group mt-2">
        <summary className="cursor-pointer list-none py-2 font-mono text-xs text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Show all {operations.length} operations ↓</span>
          <span className="hidden group-open:inline">Show fewer ↑</span>
        </summary>
        <OpGrid ops={operations.slice(VISIBLE_OPS)} />
      </details>
    </>
  );
}

/** Splits text into its first sentence and the rest. */
function splitFirstSentence(text: string): [string, string] {
  // A sentence ends at ". " outside a `code` span.
  let inCode = false;
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === '`') inCode = !inCode;
    if (!inCode && text[i] === '.' && text[i + 1] === ' ') {
      return [text.slice(0, i + 1), text.slice(i + 2)];
    }
  }
  return [text, ''];
}

/**
 * One "Good to know" point: the first sentence as a readable summary, the
 * remaining detail folded underneath when there is any.
 */
export function LimitItem({ text }: { text: string }) {
  const [summary, rest] = splitFirstSentence(text);

  return (
    <li className="rounded-lg border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink-2">
      <InlineMd text={summary} />
      {rest && (
        <details className="group mt-1">
          <summary className="cursor-pointer list-none font-mono text-xs text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">More detail ↓</span>
            <span className="hidden group-open:inline">Less ↑</span>
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-ink-3">
            <InlineMd text={rest} />
          </p>
        </details>
      )}
    </li>
  );
}
