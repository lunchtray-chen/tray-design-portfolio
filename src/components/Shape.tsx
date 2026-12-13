import type { CSSProperties } from "react";
import shapes from "@/data/shapes.json";
import { BLOOM } from "./blob-paths";

export type ShapeName = keyof typeof shapes;
export type ShapeData = { w: number; h: number; main: string; paths: { d: string; fill: string }[] };
export const SHAPES = shapes as Record<ShapeName, ShapeData>;
export const SHAPE_NAMES = Object.keys(shapes) as ShapeName[];
export const viewBoxOf = (name: ShapeName) => `0 0 ${SHAPES[name].w} ${SHAPES[name].h}`;

/** A shape's paths as SVG markup, in its own 0 0 w h box, in Tray's colours (for places that inline the art). */
export const shapeMarkup = (name: ShapeName) => SHAPES[name].paths.map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join("");

/**
 * Every hand-drawn shape (src/data/shapes.json, from reference/assets/shapes), inlined once per page as <symbol>s:
 * `#shape-<name>` in Tray's colours, `#shape-<name>-solid` as a one-colour silhouette that takes the <use>'s fill.
 * Plus `#shape-bloom`, the soft blob the bloom effects use.
 */
export function ShapeSprite() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      {SHAPE_NAMES.map((name) => (
        <symbol key={name} id={`shape-${name}`} viewBox={viewBoxOf(name)} overflow="visible">
          {SHAPES[name].paths.map((p, i) => <path key={i} d={p.d} fill={p.fill} />)}
        </symbol>
      ))}
      {SHAPE_NAMES.map((name) => (
        <symbol key={`${name}-solid`} id={`shape-${name}-solid`} viewBox={viewBoxOf(name)} overflow="visible">
          {SHAPES[name].paths.map((p, i) => <path key={i} d={p.d} />)}
        </symbol>
      ))}
      <symbol id="shape-bloom" viewBox="0 0 200 200" overflow="visible">
        <path d={BLOOM} />
      </symbol>
    </svg>
  );
}

/**
 * A hand-drawn shape, fitted inside a `size` square (it keeps its own proportions). Decorative by default.
 * In Tray's colours, unless `color` is given: then it's a one-colour silhouette in that colour (small markers).
 */
export function Shape({
  name, color, size, rotate, className, style,
}: {
  name: ShapeName; color?: string; size?: number | string; rotate?: number; className?: string; style?: CSSProperties;
}) {
  return (
    <svg
      viewBox={viewBoxOf(name)}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{
        width: size, height: size, flex: "none", overflow: "visible", display: "block",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        ...style,
      }}
    >
      {color
        ? <use href={`#shape-${name}-solid`} fill={color} style={{ transition: "fill .2s" }} />
        : <use href={`#shape-${name}`} />}
    </svg>
  );
}

/** Shapes whose main colour isn't `bg`, so they don't vanish into a background of the same colour. */
export const shapesVisibleOn = (bg: string, names: ShapeName[] = SHAPE_NAMES) => names.filter((n) => SHAPES[n].main !== bg);
