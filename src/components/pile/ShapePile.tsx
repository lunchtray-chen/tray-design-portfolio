import pile from "@/data/pile.json";
import { CaterpillarArt } from "./caterpillar/CaterpillarArt";

export type PileItem = (typeof pile.items)[number];
export const pileBox = pile.box;
export const pileItems: PileItem[] = pile.items;

/**
 * The static hero pile: flat hand-drawn shapes stacked edge to edge, sloping up to a peak right of centre and
 * spilling off the right edge, with the caterpillar lying in a gap facing left. This is also the resting state
 * the physics pile starts from, and what reduced-motion / no-JS visitors see.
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
          <svg
            viewBox={it.viewBox}
            style={{ transform: it.mirror ? "scaleX(-1)" : undefined }}
            dangerouslySetInnerHTML={{ __html: it.svg }}
          />
        </div>
      ))}
    </>
  );
}
