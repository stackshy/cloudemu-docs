'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * The one copy button, shared by every code surface on the site.
 * Icon morphs to a check for 1.6s after copying.
 */
export function CopyButton({
  target,
  text,
  className = '',
}: {
  /** returns the text to copy at click time (client callers) */
  target?: () => string;
  /** static text to copy (serializable — usable from server components) */
  text?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy code"
      title={copied ? 'Copied' : 'Copy'}
      onClick={async () => {
        const value = text ?? target?.() ?? '';
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          // Clipboard API is blocked (http, iframe, permissions): fall back to
          // a hidden textarea + execCommand so copy still works.
          const ta = document.createElement('textarea');
          ta.value = value;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          ta.remove();
          if (!ok) return;
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className={`rounded p-1.5 text-ink-3 transition-colors hover:bg-raised hover:text-ink ${className}`}
    >
      {copied ? (
        <Check className="size-3.5 text-ok" />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  );
}
