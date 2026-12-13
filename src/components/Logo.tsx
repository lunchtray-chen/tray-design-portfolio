import { SHAPES, viewBoxOf, type ShapeName } from "./Shape";

/**
 * The logo: Tray's tomato (reference/assets/shapes/tomato.svg), or the lemon on accent-coloured case-study heroes.
 * Drawn in Tray's colours.
 */
export function Logo({ onAccent = false, size = 36 }: { onAccent?: boolean; size?: number }) {
  const name: ShapeName = onAccent ? "lemon" : "tomato";
  return (
    <svg viewBox={viewBoxOf(name)} width={size} height={size} aria-hidden="true" style={{ overflow: "visible", display: "block" }}>
      {SHAPES[name].paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
}
