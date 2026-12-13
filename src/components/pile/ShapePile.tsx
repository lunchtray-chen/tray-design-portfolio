import pile from "@/data/pile.json";
import { shapeMarkup, viewBoxOf, type ShapeName } from "../Shape";
import { CaterpillarArt } from "./caterpillar/CaterpillarArt";

export type PileItem = (typeof pile.items)[number];
export const pileBox = pile.box;
export const pileItems: PileItem[] = pile.items;

/**
 * The static hero pile: Tray's hand-drawn shapes (reference/assets/shapes) with the caterpillar, laid out by
 * src/data/pile.json (name, box in stage px from the bottom-left, rotation). The layout is a physically settled pile,
 * so when the physics starts on load it barely moves. This is also what reduced-motion / no-JS visitors see.
 */
export function ShapePileItems() {
  return (
    <>
      {pileItems.map((it) => it.name === "caterpillar" ? (
        <CaterpillarArt key={it.name} />
      ) : (
        <div
          key={it.name}
          data-shape={it.name}
          className="shape-pile__item"
          style={{ left: it.left, bottom: it.bottom, width: it.width, height: it.height, transform: `rotate(${it.rotate}deg)` }}
        >
          <svg viewBox={viewBoxOf(it.name as ShapeName)} dangerouslySetInnerHTML={{ __html: shapeMarkup(it.name as ShapeName) }} />
        </div>
      ))}
    </>
  );
}
