"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { pileBox } from "./pile-box";

/**
 * Hero pile container. Server-renders the static pile (children), then — on capable devices — upgrades it to a
 * Matter.js world where every shape can be grabbed, thrown and knocked into the others.
 *
 * - Resting state = the composed layout from pile.json. All bodies start asleep, so nothing moves until touched.
 * - Collision bodies are convex hulls of each shape's sampled outline (good enough for flat shapes; swap for
 *   concave decomposition later if the stacking needs to be tighter).
 * - Physics is skipped for prefers-reduced-motion and coarse pointers (touch) so the page scrolls normally;
 *   revisit once the interaction is specified.
 */
export function HeroPile({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let dispose: (() => void) | undefined;
    let cancelled = false;
    import("./physics").then(({ attachPhysics }) => {
      if (!cancelled) dispose = attachPhysics(stage, pileBox.height);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <div aria-hidden="true" className="shape-pile">
      <div ref={stageRef} className="shape-pile__stage">
        {children}
      </div>
    </div>
  );
}
