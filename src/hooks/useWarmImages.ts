import { useEffect, type RefObject } from "react";

/** How long to wait for the browser to be idle before fetching the rest anyway. */
const IDLE_TIMEOUT_MS = 1500;

/**
 * Once the page has loaded and the browser is idle, fetch the images that are waiting to be scrolled near (and those
 * in hidden tabs), so scrolling and switching tabs never waits on the network. Images on screen load first, as
 * usual. It switches each lazy image to eager, so the browser picks the same size it would have picked anyway.
 */
export function useWarmImages(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    // Older Safari has no requestIdleCallback.
    const hasIdle = typeof (window as { requestIdleCallback?: unknown }).requestIdleCallback === "function";
    let idle = 0;
    const warm = () => {
      ref.current?.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
    };
    const schedule = () => {
      idle = hasIdle ? requestIdleCallback(warm, { timeout: IDLE_TIMEOUT_MS }) : window.setTimeout(warm, IDLE_TIMEOUT_MS / 3);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (hasIdle) cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [ref]);
}
