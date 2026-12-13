"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { pileBox } from "./pile-box";

/**
 * Hero pile container. Server-renders the static pile (children), then upgrades it to a live Rapier world
 * (world.ts) where every shape can be grabbed and thrown, and the caterpillar can be picked up and fed.
 *
 * - Resting state = the composed layout from pile.json, a physically settled pile, so it barely moves when the
 *   physics wakes on load.
 * - Works with mouse and touch: only the shapes themselves block scrolling (touch-action: none), so swiping the
 *   empty hero still scrolls the page.
 * - prefers-reduced-motion keeps the static pile.
 * - `?debug=pile` draws colliders, eating zones and live state over the pile.
 */
export function HeroPile({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const debug = new URLSearchParams(window.location.search).get("debug") === "pile";

    let dispose: (() => void) | undefined;
    let cancelled = false;
    import("./world")
      .then(({ attachWorld }) => attachWorld(stage, pileBox.height, { debug, isCancelled: () => cancelled }))
      .then((d) => {
        if (cancelled) d();
        else dispose = d;
      })
      .catch((err) => console.error("[hero pile]", err)); // the static pile stays as-is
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
