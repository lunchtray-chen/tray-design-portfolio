"use client";

import { useEffect, useState } from "react";

/** Returns the id of the last section whose top has passed `offset` px from the top of the viewport. */
export function useScrollSpy(ids: string[], offset = 180) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");
  useEffect(() => {
    const list = key.split("|");
    let frame = 0;
    const measure = () => {
      frame = 0;
      let cur = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < offset) cur = id;
      }
      setActive(cur);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(frame);
    };
  }, [key, offset]);
  return [active, setActive] as const;
}
