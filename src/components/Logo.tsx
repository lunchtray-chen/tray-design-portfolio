import { LOGO_BODY, LOGO_LEAF } from "./logo-paths";

/** The tomato logo. On accent-coloured heroes the body turns Golden (per the case-study screens). */
export function Logo({ body = "var(--tangerine)", size = 36 }: { body?: string; size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" style={{ overflow: "visible", display: "block" }}>
      <path d={LOGO_BODY} fill={body} />
      <path d={LOGO_LEAF} fill="var(--avocado)" />
    </svg>
  );
}
