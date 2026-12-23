"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SETTLE_MS = 150; // no scroll events for this long = the scroll has finished

/**
 * Returns the id of the last section whose top has passed `offset` px from the top of the viewport (at the very
 * bottom of the page, the last section on screen, since the final sections can't scroll up that far), and `select`.
 *
 * `select(id)` is for a click in the nav: it marks that section straight away and holds it while the page scrolls
 * there, instead of passing through every section on the way (which made the star flicker). It follows the page
 * again from the next scroll after that one has finished.
 */
export function useScrollSpy(ids: string[], offset = 180) {
  const [active, setActive] = useState(ids[0]);
  const held = useRef<{ settled: boolean; timer: number } | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|");
    let frame = 0;
    const measure = () => {
      frame = 0;
      let cur = list[0];
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      for (const id of list) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top === undefined) continue;
        if (top < offset || (atBottom && top < window.innerHeight)) cur = id;
      }
      setActive(cur);
    };
    const on = () => {
      const h = held.current;
      if (h && !h.settled) {
        // Still scrolling to the picked section: keep it, and note when the scroll stops.
        window.clearTimeout(h.timer);
        h.timer = window.setTimeout(() => { h.settled = true; }, SETTLE_MS);
        return;
      }
      held.current = null; // a new scroll after it finished: follow the page again
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(frame);
    };
  }, [key, offset]);

  const select = useCallback((id: string) => {
    if (held.current) window.clearTimeout(held.current.timer);
    // If the page doesn't need to scroll (already there), let go shortly; a scroll that starts resets this.
    const h = { settled: false, timer: 0 };
    h.timer = window.setTimeout(() => { h.settled = true; }, SETTLE_MS * 2);
    held.current = h;
    setActive(id);
  }, []);

  return [active, select] as const;
}
