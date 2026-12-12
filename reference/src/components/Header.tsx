import shapes from "../data/shape-paths.json";
import logoSvg from "../../assets/logo-tomato.svg?raw"; // or inline the SVG / use an <img>

type Tab = "works" | "artworks" | "about";
/** Each tab has its own little hand-drawn marker shown only when that tab is active. */
const MARKERS: Record<Tab, { shape: keyof typeof shapes; color: string }> = {
  works:    { shape: "star",    color: "var(--tangerine)" },
  artworks: { shape: "flower",  color: "var(--coral)" },
  about:    { shape: "scallop", color: "var(--teal)" },
};

export function Header({ active, markerColor }: { active: Tab; markerColor?: string }) {
  const links: [Tab, string, string][] = [["works", "Works", "/"], ["artworks", "Artworks", "/artworks"], ["about", "About", "/about"]];
  return (
    <header className="site-header">
      <a href="/" aria-label="Tray, home" className="site-header__logo" dangerouslySetInnerHTML={{ __html: logoSvg }} />
      <nav className="site-header__nav">
        {links.map(([id, label, href]) => {
          const on = id === active;
          const m = MARKERS[id];
          return (
            <a key={id} href={href} aria-current={on ? "page" : undefined} className="site-header__link">
              {on && (
                <svg viewBox="0 0 200 200" aria-hidden="true" width={14} height={14} style={{ overflow: "visible" }}>
                  <path d={(shapes as Record<string, string>)[m.shape]} fill={markerColor ?? m.color} />
                </svg>
              )}
              {label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
