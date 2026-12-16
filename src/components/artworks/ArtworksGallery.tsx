"use client";

import { useState } from "react";
import { ArtworkCard, ArtworkFeature } from "./ArtworkCard";
import { Lightbox } from "./Lightbox";
import { MEDIUM_FILTERS, type Artwork, type Medium } from "@content/artworks";

type Cell = { art: Artwork; index: number };
type Open = (art: Artwork) => void;
type Row =
  | { kind: "feature"; feature: Artwork; stack: Cell[]; side: "left" | "right" }
  | { kind: "grid"; cols: Cell[][] };

/** Featured pieces up to 1.4 : 1 are tall enough to have two cards stacked beside them; wider ones get one. */
const isTall = (aspect: string) => {
  const [w, h] = aspect.split("/").map(Number);
  return w / h < 1.4;
};

/**
 * The screen's rhythm: [featured | stack] → 3 columns → [stack | featured] → 3 columns…
 * A featured piece gets 2 cards stacked beside it (and 2-deep columns after), or 1 if it's wide.
 */
function layout(list: Artwork[]): Row[] {
  const features = list.filter((a) => a.featured);
  const small: Cell[] = list.filter((a) => !a.featured).map((art, index) => ({ art, index }));
  const rows: Row[] = [];
  let i = 0;
  features.forEach((feature, f) => {
    const depth = isTall(feature.aspect) ? 2 : 1;
    rows.push({ kind: "feature", feature, stack: small.slice(i, i + depth), side: f % 2 ? "right" : "left" });
    i += depth;
    const cols = [0, 1, 2].map((c) => small.slice(i + c * depth, i + (c + 1) * depth)).filter((c) => c.length);
    if (cols.length) rows.push({ kind: "grid", cols });
    i += depth * 3;
  });
  while (i < small.length) {
    rows.push({ kind: "grid", cols: [0, 1, 2].map((c) => small.slice(i + c, i + c + 1)).filter((c) => c.length) });
    i += 3;
  }
  return rows;
}

export function ArtworksGallery({ artworks }: { artworks: Artwork[] }) {
  const [filter, setFilter] = useState<Medium | "all">("all");
  const list = filter === "all" ? artworks : artworks.filter((a) => a.medium === filter);
  const rows = layout(list);
  // The lightbox steps through pieces in the order they appear on the page (and only those the filter shows).
  const order = rows.flatMap((row) => (row.kind === "feature" ? [row.feature, ...row.stack.map((c) => c.art)] : row.cols.flat().map((c) => c.art)));
  const [viewing, setViewing] = useState<number | null>(null);
  const open: Open = (art) => setViewing(order.indexOf(art));

  return (
    <>
      <div role="group" aria-label="Filter by medium" className="aw-filters chip-row">
        {MEDIUM_FILTERS.map((m) => (
          <button key={m.id} type="button" className="chip" aria-pressed={filter === m.id} onClick={() => { setFilter(m.id); setViewing(null); }}>
            {m.label}
          </button>
        ))}
      </div>
      <section aria-label="Gallery" className="aw-gallery" aria-live="polite">
        {rows.length === 0 && <p className="t-body">Nothing here yet.</p>}
        {rows.map((row, r) =>
          row.kind === "feature" ? (
            <div key={`${filter}-${r}`} className={`aw-row aw-row--feature aw-row--${row.side}`}>
              <ArtworkFeature art={row.feature} onOpen={() => open(row.feature)} />
              {row.stack.length > 0 && <Column cells={row.stack} onOpen={open} />}
            </div>
          ) : (
            <div key={`${filter}-${r}`} className="aw-row">
              {row.cols.map((c, k) => <Column key={k} cells={c} onOpen={open} />)}
            </div>
          ),
        )}
      </section>
      <Lightbox items={order} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
    </>
  );
}

function Column({ cells, onOpen }: { cells: Cell[]; onOpen: Open }) {
  return (
    <div className="aw-col">
      {cells.map((c) => <ArtworkCard key={c.index} art={c.art} onOpen={() => onOpen(c.art)} />)}
    </div>
  );
}
