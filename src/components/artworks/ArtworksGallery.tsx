"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArtworkCard, ArtworkFeature, CARD_SIZES, FEATURE_SIZES, mediumLabel } from "./ArtworkCard";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { MEDIUM_FILTERS, type Artwork, type Medium } from "@content/artworks";

/**
 * Masonry: every piece drops into whichever column is shortest so far, so the vertical gap
 * between pieces is always the same and the tops of neighbouring pieces don't line up.
 * A featured piece spans two neighbouring columns — the pair that's highest up.
 * Column count and gaps come from CSS (`--aw-cols`, row-gap, column-gap); without JS the
 * CSS grid fallback shows the same pieces in plain rows.
 */
function place(g: HTMLElement, turn: { n: number }) {
  const cs = getComputedStyle(g);
  const cols = Math.max(1, parseInt(cs.getPropertyValue("--aw-cols")) || 3);
  const gx = parseFloat(cs.columnGap) || 0;
  const gy = parseFloat(cs.rowGap) || 0;
  const items = Array.from(g.querySelectorAll<HTMLElement>(":scope > .aw-item"));
  g.dataset.masonry = "";
  const colW = (g.clientWidth - gx * (cols - 1)) / cols;
  // Set every width first, then read every height, so the browser lays out once.
  const spans = items.map((el) => Math.min(cols, Number(el.dataset.span) || 1));
  items.forEach((el, i) => { el.style.width = `${spans[i] * colW + (spans[i] - 1) * gx}px`; });
  const heights = items.map((el) => el.offsetHeight);
  const h = new Array<number>(cols).fill(0);
  turn.n = 0;
  items.forEach((el, i) => {
    const span = spans[i];
    let best = 0;
    let bestTop = Infinity;
    for (let c = 0; c + span <= cols; c++) {
      const top = Math.max(...h.slice(c, c + span));
      // Ties between pairs alternate sides from one feature to the next, so they don't all hug the left.
      const better = top < bestTop || (span > 1 && top === bestTop && turn.n % 2 === 1);
      if (better) { best = c; bestTop = top; }
    }
    if (span > 1) turn.n++;
    el.style.left = `${best * (colW + gx)}px`;
    el.style.top = `${bestTop}px`;
    for (let c = best; c < best + span; c++) h[c] = bestTop + heights[i] + gy;
  });
  g.style.height = `${Math.max(0, Math.max(...h) - gy)}px`;
}

export function ArtworksGallery({ artworks }: { artworks: Artwork[] }) {
  const [filter, setFilter] = useState<Medium | "all">("all");
  const list = filter === "all" ? artworks : artworks.filter((a) => a.medium === filter);
  // The lightbox steps through pieces in data order (and only those the filter shows).
  const [viewing, setViewing] = useState<number | null>(null);
  const open = (art: Artwork) => setViewing(list.indexOf(art));
  const gallery = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const g = gallery.current;
    if (!g) return;
    const turn = { n: 0 };
    let width = -1;
    const run = () => place(g, turn);
    run();
    const ro = new ResizeObserver(() => {
      if (g.clientWidth !== width) { width = g.clientWidth; run(); }
    });
    ro.observe(g);
    let live = true;
    document.fonts?.ready.then(() => { if (live) run(); });
    return () => { live = false; ro.disconnect(); };
  }, [filter]);

  return (
    <>
      <div role="group" aria-label="Filter by medium" className="aw-filters chip-row">
        {MEDIUM_FILTERS.map((m) => (
          <button key={m.id} type="button" className="chip" aria-pressed={filter === m.id} onClick={() => { setFilter(m.id); setViewing(null); }}>
            {m.label}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="t-body aw-empty">Nothing here yet.</p>}
      <section ref={gallery} aria-label="Gallery" className="aw-gallery" aria-live="polite">
        {list.map((art) => (
          <div key={artworks.indexOf(art)} className="aw-item" data-span={art.featured ? 2 : 1}>
            {art.featured
              ? <ArtworkFeature art={art} onOpen={() => open(art)} />
              : <ArtworkCard art={art} onOpen={() => open(art)} />}
          </div>
        ))}
      </section>
      <Lightbox items={list.map(toItem)} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
    </>
  );
}

/** An artwork as a lightbox picture: its title and line underneath, and the grid's copy showing while the sharp one loads. */
function toItem(art: Artwork): LightboxItem {
  return {
    image: art.image, aspect: art.aspect, alt: art.alt, title: art.title, description: art.description,
    label: mediumLabel(art), thumbSizes: art.featured ? FEATURE_SIZES : CARD_SIZES,
  };
}
