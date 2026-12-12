import pile from "../data/pile.json";

/**
 * The hero "pile": flat hand-drawn shapes (loosely food: tomato, carrot, pea pod, mushroom + flowers/stars)
 * stacked edge to edge with no overlap, with the caterpillar lying in a gap at mid-height facing left.
 * Positions are absolute inside a 640px reference box, scaled .88 from 75% 100%, bleeding 220px off the right.
 * In production each item can be made draggable (that was the original intent).
 */
export function ShapePile() {
  const { box, items } = pile as any;
  return (
    <div aria-hidden="true" className="shape-pile">
      <div style={{ position: "absolute", left: 0, right: -box.bleedRight, bottom: 0, height: box.height, transform: `scale(${box.scale})`, transformOrigin: box.origin }}>
        {items.map((it: any) => (
          <div key={it.name} data-shape={it.name} style={{ position: "absolute", left: it.left, bottom: it.bottom, width: it.width, height: it.height, transform: `rotate(${it.rotate}deg)` }}>
            <svg viewBox={it.viewBox} style={{ width: "100%", height: "100%", display: "block", overflow: "visible", transform: it.mirror ? "scaleX(-1)" : undefined }}
              dangerouslySetInnerHTML={{ __html: it.svg }} />
          </div>
        ))}
      </div>
    </div>
  );
}
