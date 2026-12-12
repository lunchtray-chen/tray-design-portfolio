import { useEffect, useState } from "react";
/** Returns the id of the last section whose top has passed `offset` px from the top of the viewport. */
export function useScrollSpy(ids: string[], offset = 180) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const on = () => {
      let cur = ids[0];
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < offset) cur = id; }
      setActive(cur);
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [ids.join("|"), offset]);
  return [active, setActive] as const;
}
