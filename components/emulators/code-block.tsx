import { CopyButton } from '@/components/code/copy-button';

/** A static code block in the site's code style: label, copy button, mono body. */
export function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <figure className="u-codeblock not-prose my-4 overflow-hidden">
      <figcaption className="flex items-center gap-2 border-b border-line bg-surface px-3.5 py-1.5">
        <span className="rounded-[3px] border border-line px-1 py-px font-mono text-[10px] font-medium tracking-wider text-ink-3">
          {label}
        </span>
        <CopyButton text={code} className="ms-auto" />
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.65] text-ink">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
