"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useWarmImages } from "@/hooks/useWarmImages";

/** Page-change fade: the new page's content fades in, all at once. */
const FADE = { ms: 250, ease: "ease-out" };

let loaded = false; // true from a frame after the first page has shown

/**
 * Next shows this wrapper anew on every page change (unlike the layout). After the first load, the page's <main>
 * fades in quickly. The header sits outside <main>, so its own word animation isn't touched, and case studies are
 * skipped (their <main> is nested deeper): they enter with the bloom wipe. `display: contents` keeps the wrapper
 * out of the layout.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useWarmImages(ref);
  // Runs each time a page is shown, including pages Next kept alive and shows again (it re-runs their effects).
  useLayoutEffect(() => {
    if (!loaded) {
      // The first page load doesn't fade. Set a frame later, so React's dev-mode double run is skipped too.
      const id = requestAnimationFrame(() => { loaded = true; });
      return () => cancelAnimationFrame(id);
    }
    const main = ref.current?.querySelector<HTMLElement>(":scope > main");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // React and Next can run this more than once while a page appears (dev-mode double runs, re-showing a kept-alive
    // page). Restarting or cancelling a fade halfway makes it flash, so start one only if none is running, and let
    // it finish.
    if (main.getAnimations().some((a) => a.id === "page-fade" && a.playState === "running")) return;
    main.animate([{ opacity: 0 }, { opacity: 1 }], { id: "page-fade", duration: FADE.ms, easing: FADE.ease });
  }, []);
  return <div ref={ref} style={{ display: "contents" }}>{children}</div>;
}
