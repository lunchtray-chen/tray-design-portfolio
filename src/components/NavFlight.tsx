"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * When the active nav tab changes (any client navigation, back/forward included), the old tab's marker rolls along
 * the text line from where it was to the new tab, the letters parting to let it through; on arrival it ducks and
 * pops back as the new tab's shape and colour. Rendered inside the header nav; the
 * header itself remounts per page, so the last marker's position lives at module level.
 */
export const FLIGHT = {
  size: 14, // marker px
  msPerPx: 2.5,
  minMs: 380,
  maxMs: 800,
  hop: 0, // px the marker lifts mid-flight (0: it travels straight through the line of text)
  shrink: 0.5, // scale it ducks to just before it changes shape
  popMs: 220,
  // cross: px of marker travel either side of a letter over which that letter steps across to the other side
  // (small = the gap stays clean; the letter whisks past behind the marker).
  letter: { cross: 10 },
};

/** `words`: each tab label's left edge, from the nav's right edge (the marker joining/leaving a tab shifts them). */
type Snap = { tab: string; fromRight: number; cy: number; shape: string; viewBox: string; color: string; words: Record<string, number> };
const WORD = ".site-header__word";
const wordKey = (el: Element) => el.closest("a")?.getAttribute("aria-label") ?? "";
let last: Snap | null = null;

const NS = "http://www.w3.org/2000/svg";
const MARKER = '[aria-current="page"] .site-header__marker';

/** The active marker, relative to the nav (x from its right edge: the nav is right-aligned, so that's what holds still). */
function snap(nav: HTMLElement, tab: string): Snap | null {
  const m = nav.querySelector<SVGSVGElement>(MARKER);
  const use = m?.querySelector("use");
  if (!m || !use) return null;
  const n = nav.getBoundingClientRect(), r = m.getBoundingClientRect();
  return {
    tab,
    fromRight: n.right - (r.left + r.width / 2),
    cy: r.top + r.height / 2 - n.top,
    shape: use.getAttribute("href") ?? "",
    viewBox: m.getAttribute("viewBox") ?? "0 0 200 200", // each shape has its own box
    color: use.getAttribute("fill") ?? "currentColor",
    words: Object.fromEntries([...nav.querySelectorAll(WORD)].map((w) => [wordKey(w), n.right - w.getBoundingClientRect().left])),
  };
}

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2; // gentle: a steady cruise through the letters
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const smoothstep = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

/** Runs the flight. Returns a cancel function that reports whether it cut the flight short. */
function fly(nav: HTMLElement, from: Snap, to: Snap, onDone: () => void): () => boolean {
  const n = nav.getBoundingClientRect();
  const x0 = n.width - from.fromRight, x1 = n.width - to.fromRight;
  const y0 = from.cy, y1 = to.cy;
  const dist = Math.abs(x1 - x0), dir = Math.sign(x1 - x0) || 1;
  const { size, letter: L } = FLIGHT;
  const r = size / 2;
  const ms = Math.min(FLIGHT.maxMs, Math.max(FLIGHT.minMs, dist * FLIGHT.msPerPx));
  // Rolls along the line, ending upright (whole turns).
  const spin = dir * Math.max(1, Math.round(dist / (2 * Math.PI * r))) * 360;

  const target = nav.querySelector<SVGSVGElement>(MARKER);
  if (target) target.style.opacity = "0";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", from.viewBox);
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("site-header__flyer");
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", from.shape);
  use.style.fill = from.color;
  svg.appendChild(use);
  nav.appendChild(svg);

  // The marker leaving one tab and joining another moves every word between the two by the marker's width (and
  // nothing else). Each letter starts where it was on the old page and steps across to its new place at the moment
  // the marker passes it, so the letters behind the marker are already in their new places, the ones ahead still in
  // their old ones, and the gap between them, exactly the marker's width, travels with the marker.
  const letters: { el: HTMLElement; mid: number; d: number }[] = [];
  for (const w of nav.querySelectorAll<HTMLElement>(WORD)) {
    const was = from.words[wordKey(w)];
    if (was === undefined) continue;
    const d = n.right - w.getBoundingClientRect().left - was; // old x − new x
    if (Math.abs(d) < 0.5) continue;
    for (const el of w.querySelectorAll<HTMLElement>(".site-header__char")) {
      const b = el.getBoundingClientRect();
      letters.push({ el, mid: b.left + b.width / 2 - n.left + d / 2, d });
    }
  }
  const setLetters = (x: number) => {
    for (const l of letters) {
      const passed = smoothstep(-L.cross, L.cross, dir * (x - l.mid));
      l.el.style.transform = passed >= 1 ? "" : `translateX(${(l.d * (1 - passed)).toFixed(2)}px)`;
    }
  };
  setLetters(x0); // before the first paint: the old page's layout, exactly

  const place = (x: number, y: number, rot: number, s: number) => {
    svg.style.transform = `translate(${(x - r).toFixed(2)}px, ${(y - r).toFixed(2)}px) rotate(${rot.toFixed(1)}deg) scale(${s.toFixed(3)})`;
  };
  place(x0, y0, 0, 1);
  let raf = requestAnimationFrame(frame);

  const t0 = performance.now();
  let done = false, swapped = false;
  function finish() {
    done = true;
    svg.remove();
    for (const l of letters) l.el.style.transform = "";
    if (target) target.style.opacity = "";
  }
  function frame(now: number) {
    const el = now - t0;
    if (el < ms) {
      const p = el / ms, e = easeInOut(p);
      const x = x0 + (x1 - x0) * e;
      const y = y0 + (y1 - y0) * e - FLIGHT.hop * Math.sin(Math.PI * e);
      place(x, y, spin * e, 1 - (1 - FLIGHT.shrink) * smoothstep(0.75, 1, p));
      setLetters(x);
    } else if (el < ms + FLIGHT.popMs) {
      setLetters(x1);
      // New shape and colour together (a blend between two palette colours would pass through off-palette mud).
      if (!swapped) { swapped = true; svg.setAttribute("viewBox", to.viewBox); use.setAttribute("href", to.shape); use.style.fill = to.color; }
      const q = (el - ms) / FLIGHT.popMs;
      place(x1, y1, 0, FLIGHT.shrink + (1 - FLIGHT.shrink) * easeOutBack(q));
    } else {
      finish();
      onDone();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  return () => {
    const cut = !done;
    cancelAnimationFrame(raf);
    if (!done) finish();
    return cut;
  };
}

export function NavFlight({ active }: { active: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const nav = ref.current?.parentElement;
    if (!nav) return;
    const prev = last;
    const now = snap(nav, active);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true, flying = false;
    // Re-measure on resize / font load, but never mid-flight: the words are still sliding then, and saving those
    // in-between spots made the next switch start the words from the wrong place (a visible jump).
    const refresh = () => { if (!alive || flying) return; const s = snap(nav, active); if (s) last = s; };
    flying = !!(prev && now && prev.tab !== active && !reduced);
    const cancel = flying ? fly(nav, prev!, now!, () => { flying = false; refresh(); }) : null;
    last = now;
    window.addEventListener("resize", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      alive = false;
      window.removeEventListener("resize", refresh);
      // Cut short (e.g. navigated again mid-flight, or React re-running the effect): forget this arrival so the
      // next header flies from where the marker started.
      if (cancel?.()) last = prev;
    };
  }, [active]);
  return <span ref={ref} hidden />;
}
