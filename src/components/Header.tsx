import Link from "next/link";
import { Logo } from "./Logo";
import { NavFlight } from "./NavFlight";
import { Shape, type ShapeName } from "./Shape";

export type Tab = "works" | "artworks" | "about";

/** Each tab has its own hand-drawn marker (a one-colour silhouette at 14px), shown only when that tab is active. */
const MARKERS: Record<Tab, { shape: ShapeName; color: string }> = {
  works: { shape: "star", color: "var(--tangerine)" },
  artworks: { shape: "flower", color: "var(--coral)" },
  about: { shape: "peach", color: "var(--teal)" },
};

const LINKS: [Tab, string, string][] = [
  ["works", "Works", "/"], // the homepage hero ("← All work"-style back links go to /#work instead)
  ["artworks", "Artworks", "/artworks"],
  ["about", "About", "/about"],
];

/**
 * Site header. `onAccent` is the case-study variant that sits inside the coloured hero:
 * white nav, the lemon in place of the tomato logo, and a marker in a contrasting accent (Teal in the screens).
 */
export function Header({ active, onAccent = false, markerColor }: { active: Tab; onAccent?: boolean; markerColor?: string }) {
  return (
    <header className={`site-header${onAccent ? " site-header--on-accent" : ""}`}>
      <Link href="/" aria-label="Tray, home" className="site-header__logo">
        <Logo onAccent={onAccent} />
      </Link>
      <nav aria-label="Main" className="site-header__nav">
        {LINKS.map(([id, label, href]) => {
          const on = id === active;
          const m = MARKERS[id];
          return (
            <Link key={id} href={href} aria-current={on ? "page" : undefined} aria-label={label} className="site-header__link">
              {on && <Shape name={m.shape} color={markerColor ?? (onAccent ? "var(--teal)" : m.color)} size={14} className="site-header__marker" />}
              {/* One span per letter, so the marker can knock them about as it flies between tabs (NavFlight). */}
              <span aria-hidden="true" className="site-header__word">
                {[...label].map((c, i) => (
                  <span key={i} className="site-header__char">{c}</span>
                ))}
              </span>
            </Link>
          );
        })}
        <NavFlight active={active} />
      </nav>
    </header>
  );
}
