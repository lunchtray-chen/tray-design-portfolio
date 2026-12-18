"use client";

import { useEffect, useRef, useState } from "react";

const SHOW_MS = 1800;

/**
 * The footer's email pill: a click copies the address (opening a mail app often does nothing) and the pill says
 * "Copied!" for a moment. If the clipboard isn't available, it falls back to the mailto link.
 */
export function EmailPill({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), SHOW_MS);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button type="button" className="email-pill" data-copied={copied || undefined} onClick={copy} aria-label={`Copy email address ${email}`}>
      <span className="email-pill__address">
        {email}
        <svg className="email-pill__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </svg>
      </span>
      <span className="email-pill__copied" aria-hidden="true">Copied!</span>
      <span className="sr-only" role="status">{copied ? "Email address copied" : ""}</span>
    </button>
  );
}
