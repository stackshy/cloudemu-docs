import { Fragment, type ReactNode } from 'react';

/**
 * Renders the small amount of Markdown the generated non-goals text uses:
 * `code` spans and **bold**. Everything else is plain text, so the generated
 * strings can never inject markup.
 */
export function InlineMd({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;

  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={i++}>{text.slice(last, m.index)}</Fragment>);
    const tok = m[0];
    parts.push(
      tok.startsWith('`') ? (
        <code key={i++} className="u-chip-code [overflow-wrap:anywhere]">{tok.slice(1, -1)}</code>
      ) : (
        <strong key={i++} className="font-semibold text-ink">{tok.slice(2, -2)}</strong>
      ),
    );
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(<Fragment key={i++}>{text.slice(last)}</Fragment>);

  return <>{parts}</>;
}
