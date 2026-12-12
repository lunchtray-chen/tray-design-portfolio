import type { CSSProperties } from "react";
import type { Accent } from "./schema";

/**
 * Text colour on an accent fill. DESIGN.md §2 says Ink on Golden/Coral/Avocado, but every screen puts white
 * text on the Avocado hero/callout/Impact panel ("the screen wins"), so Avocado is white here too.
 */
const ON_ACCENT: Record<Accent, string> = {
  tangerine: "var(--white)", teal: "var(--white)", sky: "var(--white)", avocado: "var(--white)",
  golden: "var(--ink)", coral: "var(--ink)",
};

/** CSS custom properties that theme a subtree with one accent. */
export function accentVars(a: Accent): CSSProperties {
  return {
    ["--accent" as string]: `var(--${a})`,
    ["--accent-tint" as string]: `var(--${a}-tint)`,
    ["--accent-deep" as string]: `var(--${a}-deep)`,
    ["--on-accent" as string]: ON_ACCENT[a],
  };
}

export const onAccentIsWhite = (a: Accent) => ON_ACCENT[a] === "var(--white)";

const ORDER: Accent[] = ["tangerine", "avocado", "teal", "sky", "coral", "golden"];
/** The next-project card must read as a different project: use its accent unless it clashes with the current one. */
export function nextCardAccent(current: Accent, next: Accent): Accent {
  if (next !== current) return next;
  return ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
}
