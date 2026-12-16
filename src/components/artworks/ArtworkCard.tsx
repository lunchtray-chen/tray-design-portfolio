"use client";

import { ImageSlot } from "../ImageSlot";
import { MEDIUM_FILTERS, type Artwork } from "@content/artworks";

/** Text colour on each featured-card accent (Golden and Coral are light, so they take Ink). */
const ON: Record<NonNullable<Artwork["featured"]>["accent"], string> = {
  tangerine: "var(--white)", teal: "var(--white)", sky: "var(--white)", avocado: "var(--white)", golden: "var(--ink)", coral: "var(--ink)",
};

/** The grid images' `sizes`: the lightbox reuses them for an instant, already-cached preview. */
export const CARD_SIZES = "(max-width: 640px) 50vw, 400px";
export const FEATURE_SIZES = "(max-width: 900px) 100vw, 800px";

/** Small artwork card: image + title/year. Click opens it large in the lightbox. */
export function ArtworkCard({ art, onOpen }: { art: Artwork; onOpen: () => void }) {
  return (
    <button type="button" className="artwork-card" aria-haspopup="dialog" aria-label={`View ${art.title} larger`} onClick={onOpen}>
      <div className="artwork-card__media">
        <ImageSlot src={art.image} alt={art.alt} aspect={art.aspect} label={mediumLabel(art)} sizes={CARD_SIZES} />
      </div>
      <div className="artwork-caption">
        <span className="artwork-caption__title">{art.title}</span>
        <span className="t-label">{art.year}</span>
      </div>
    </button>
  );
}

/** Featured piece: accent card with the title inside. Click opens it large in the lightbox. */
export function ArtworkFeature({ art, onOpen }: { art: Artwork; onOpen: () => void }) {
  const { accent = "tangerine", details, line } = art.featured ?? {};
  return (
    <button type="button" className="artwork-feature" aria-haspopup="dialog" aria-label={`View ${art.title} larger`} onClick={onOpen}
      style={{ background: `var(--${accent})`, color: ON[accent] }}>
      <ImageSlot src={art.image} alt={art.alt} aspect={art.aspect} label={mediumLabel(art)} tone="on-accent" sizes={FEATURE_SIZES} />
      <div className="artwork-feature__caption">
        <div className="artwork-feature__titles">
          <span className="t-display-28">
            {art.title}{details && <> <span aria-hidden="true" className="artwork-feature__sep">/</span> <span className="artwork-feature__details">{details}</span></>}
          </span>
          {line && <span className="artwork-feature__line">{line}</span>}
        </div>
        <span className="artwork-feature__year">{art.year}</span>
      </div>
    </button>
  );
}

/** Placeholder text for an empty slot. */
export const mediumLabel = (art: Artwork) => MEDIUM_FILTERS.find((m) => m.id === art.medium)?.label;
