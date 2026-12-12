import type { CSSProperties } from "react";
import shapes from "@/data/shape-paths.json";

export type ShapeName = keyof typeof shapes;

/** Every hand-drawn path, inlined once per page as <symbol>s (DESIGN.md §10: "sprite, not per instance"). */
export function ShapeSprite() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      {Object.entries(shapes).map(([name, d]) => (
        <symbol key={name} id={`shape-${name}`} viewBox="0 0 200 200" overflow="visible">
          <path d={d} />
        </symbol>
      ))}
    </svg>
  );
}

/** A flat hand-drawn shape. Decorative by default. `size` is px or any CSS length. */
export function Shape({
  name, color, size, rotate, className, style,
}: {
  name: ShapeName; color: string; size?: number | string; rotate?: number; className?: string; style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{
        width: size, height: size, flex: "none", overflow: "visible", display: "block",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        ...style,
      }}
    >
      <use href={`#shape-${name}`} fill={color} style={{ transition: "fill .2s" }} />
    </svg>
  );
}
