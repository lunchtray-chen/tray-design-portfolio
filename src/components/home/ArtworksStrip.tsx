import Link from "next/link";
import { Shape, type ShapeName } from "../Shape";

/** Six hand-drawn shapes on coloured / charcoal squares, from the home screen. */
const TILES: { bg: string; shape: ShapeName; color: string }[] = [
  { bg: "var(--tangerine)", shape: "pebble", color: "var(--coral)" },
  { bg: "var(--charcoal-2)", shape: "flower", color: "var(--coral)" },
  { bg: "var(--teal)", shape: "plus", color: "var(--sky)" },
  { bg: "var(--charcoal-2)", shape: "scallop", color: "var(--golden)" },
  { bg: "var(--golden)", shape: "star", color: "var(--ink)" },
  { bg: "var(--charcoal-2)", shape: "mound", color: "var(--sky)" },
];

export function ArtworksStrip() {
  return (
    <Link href="/artworks" className="artworks-strip">
      <div className="artworks-strip__text">
        <h3 className="t-display-44">Artworks</h3>
        <p>Illustrations, posters and the odd 3D render.</p>
        <span className="artworks-strip__cta">See it all →</span>
      </div>
      <div aria-hidden="true" className="artworks-strip__tiles">
        {TILES.map((t, i) => (
          <div key={i} className="artworks-strip__tile" style={{ background: t.bg }}>
            <Shape name={t.shape} color={t.color} size="70%" />
          </div>
        ))}
      </div>
    </Link>
  );
}
