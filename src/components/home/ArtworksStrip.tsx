import Link from "next/link";
import { Shape, type ShapeName } from "../Shape";
import { Arrowed } from "../Arrowed";

/** Six hand-drawn shapes (in Tray's colours) on coloured / charcoal squares, from the home screen. */
const TILES: { bg: string; shape: ShapeName }[] = [
  { bg: "var(--tangerine)", shape: "peach" },
  { bg: "var(--charcoal-2)", shape: "flower" },
  { bg: "var(--teal)", shape: "lemon" },
  { bg: "var(--charcoal-2)", shape: "orange" },
  { bg: "var(--golden)", shape: "star" },
  { bg: "var(--charcoal-2)", shape: "peas" },
];

export function ArtworksStrip() {
  return (
    <Link href="/artworks" className="artworks-strip">
      <div className="artworks-strip__text">
        <h3 className="t-display-44">Artworks</h3>
        <p>Illustrations, posters and the odd 3D render.</p>
        <span className="artworks-strip__cta"><Arrowed>See it all</Arrowed></span>
      </div>
      <div aria-hidden="true" className="artworks-strip__tiles">
        {TILES.map((t, i) => (
          <div key={i} className="artworks-strip__tile" style={{ background: t.bg }}>
            <Shape name={t.shape} size="70%" />
          </div>
        ))}
      </div>
    </Link>
  );
}
