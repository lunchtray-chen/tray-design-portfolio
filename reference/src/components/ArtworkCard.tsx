import { useState, type ReactNode } from "react";
import shapes from "../data/shape-paths.json";
import { accents, type AccentName } from "../tokens/tokens";

type Props = {
  title: string;
  year: string;
  description: string;
  image: ReactNode;           // the front image (aspect ratio comes from the artwork)
  backImages: ReactNode[];    // 1 for square/landscape cards, 2 for tall cards, 3 for featured
  accent: AccentName;         // small cards cycle bloomCycle; featured cards bloom Ink
  featured?: false;
};

/**
 * Artworks card. Click: a hand-drawn blob grows from the bottom (1.1s) until it covers the whole card
 * in the card's accent; the back text fades in almost at once (.12s delay, .3s fade). Click again to close
 * (blob shrinks in .8s). Several cards can be open. Back shows title + one line + stacked images, no year.
 */
export function ArtworkCard({ title, year, description, image, backImages, accent }: Props) {
  const [open, setOpen] = useState(false);
  const a = accents[accent];
  return (
    <button type="button" className="artwork-card" aria-pressed={open} onClick={() => setOpen(o => !o)}>
      <div className="artwork-card__media">
        {image}
        <svg viewBox="0 0 200 200" aria-hidden="true" className="artwork-card__blob"
          style={{ transform: open ? "scale(1.9) rotate(-8deg)" : "scale(0)", transitionDuration: open ? "var(--bloom-open)" : "var(--bloom-close)" }}>
          <path d={(shapes as Record<string, string>).bloom} fill={a.main} />
        </svg>
        <div className="artwork-card__back" style={{ color: a.onMain, opacity: open ? 1 : 0, transitionDelay: open ? ".12s" : "0s", pointerEvents: open ? "auto" : "none" }}>
          <span className="t-display-22">{title}</span>
          <p className="t-fine">{description}</p>
          <div className="artwork-card__stack">{backImages}</div>
        </div>
      </div>
      <div className="caption"><span className="caption__title">{title}</span><span className="t-label">{year}</span></div>
    </button>
  );
}
