"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { BLOOM } from "./blob-paths";

/**
 * A link into a case study that wipes the screen with a hand-drawn blob (the same "bloom" shape as the artwork
 * cards) in that study's accent: it blooms from where you clicked until it covers the screen and the page changes
 * underneath. The colour then stays as the case study's backdrop while everything under its hero slides up into
 * place and the hero text fades in (CSS in case-study.css, html[data-wipe]). Modified clicks (new tab) and reduced
 * motion navigate normally.
 */
export const WIPE = {
  bloomMs: 700, // blob grows to cover the screen
  entranceMaxMs: 2500, // the case-study entrance (slide .65s, then fades to ~1.2s) is over by then
  shrinkMs: 650, // not a case study (password page): the blob shrinks back away instead
  shrinkEase: "cubic-bezier(.75,0,.75,.2)", // --ease-bloom mirrored: the bloom played in reverse
  giveUpMs: 6000, // never leave the cover up longer than this
  spin: -10, // deg the blob turns as it grows
};

// The bloom path's centre and its shortest radius, in its 200×200 box (BLOOM in src/components/blob-paths.ts).
const BLOB = { cx: 101, cy: 113, r: 78 };

/** A CSS `cubic-bezier(x1,y1,x2,y2)` easing as a function of progress (0…1). */
function bezier(css: string): (t: number) => number {
  const [x1, y1, x2, y2] = (css.match(/-?[\d.]+/g) ?? ["0", "0", "1", "1"]).map(Number);
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  return (t) => {
    if (t <= 0 || t >= 1) return Math.min(1, Math.max(0, t));
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 24; i++) { u = (lo + hi) / 2; if (at(x1, x2, u) < t) lo = u; else hi = u; }
    return at(y1, y2, u);
  };
}

type Bloom = { grow(ms: number, ease: string): Promise<void>; shrink(ms: number, ease: string): Promise<void> };
const NS = "http://www.w3.org/2000/svg";

/**
 * Safari (and every iPhone/iPad browser, which all run Safari's engine): a screen-sized blob SVG scaled by the
 * GPU. Safari draws the layer once and stretches it, so it's smooth, and keeping the layer screen-sized (scaled
 * up ~3× at the end instead of drawn thousands of pixels across) stops the flicker the full-size one had. It just
 * gets slightly soft at the very end, when its edge is off-screen and moving fast. Redrawing the blob every frame
 * (canvas, clip-path) is choppy in Safari.
 */
function layerBloom(cover: HTMLElement, color: string, x: number, y: number, k: number): Bloom {
  const vw = window.innerWidth, vh = window.innerHeight;
  const size = Math.min(k * 200, Math.max(vw, vh));
  const end = (k * 200) / size;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  Object.assign(svg.style, {
    width: `${size}px`, height: `${size}px`,
    left: `${x - (BLOB.cx / 200) * size}px`, top: `${y - (BLOB.cy / 200) * size}px`,
    transformOrigin: `${(BLOB.cx / 2).toFixed(2)}% ${(BLOB.cy / 2).toFixed(2)}%`,
  });
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", "#shape-bloom");
  use.setAttribute("fill", color);
  svg.appendChild(use);
  cover.appendChild(svg);
  const small = { transform: "scale(0) rotate(0deg)" }, big = { transform: `scale(${end}) rotate(${WIPE.spin}deg)` };
  const run = (keys: Keyframe[], ms: number, easing: string) =>
    svg.animate(keys, { duration: ms, easing, fill: "both" }).finished.then(() => undefined);
  return { grow: (ms, ease) => run([small, big], ms, ease), shrink: (ms, ease) => run([big, small], ms, ease) };
}

/**
 * Chrome and the rest: the blob drawn on a screen-sized canvas every frame, which is cheap there and never makes a
 * layer bigger than the screen. (Chrome showed the full-size scaled SVG's flicker too.)
 */
function canvasBloom(cover: HTMLElement, color: string, x: number, y: number, k: number): Bloom {
  const canvas = document.createElement("canvas");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  cover.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const shape = new Path2D(BLOOM);
  const run = (ms: number, easing: string, grow: boolean) => new Promise<void>((done) => {
    if (!ctx) return done();
    const ease = bezier(easing);
    let start = 0;
    const frame = (now: number) => {
      if (!canvas.isConnected) return done();
      start ||= now;
      const t = Math.min(1, (now - start) / ms);
      const p = grow ? ease(t) : 1 - ease(t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (p > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(x, y);
        ctx.rotate((WIPE.spin * p * Math.PI) / 180);
        ctx.scale(k * p, k * p);
        ctx.translate(-BLOB.cx, -BLOB.cy);
        ctx.fillStyle = color;
        ctx.fill(shape);
      }
      if (t < 1) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
  return { grow: (ms, ease) => run(ms, ease, true), shrink: (ms, ease) => run(ms, ease, false) };
}

/** Blooms `color` from (x, y) until it covers the screen, then calls `navigate` and plays the case-study entrance. */
export function wipe(x: number, y: number, color: string, navigate: () => void) {
  const vw = window.innerWidth, vh = window.innerHeight;
  // Big enough (px per path unit) that the blob's shortest radius reaches the farthest corner.
  const reach = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
  const k = (reach / BLOB.r) * 1.08;

  const cover = document.createElement("div");
  cover.className = "bloom-wipe";
  cover.setAttribute("aria-hidden", "true");
  cover.style.color = color; // resolves var(--accent) so the canvas can use it
  document.body.appendChild(cover);
  const safari = navigator.vendor.startsWith("Apple");
  const blob = (safari ? layerBloom : canvasBloom)(cover, safari ? color : getComputedStyle(cover).color, x, y, k);

  const root = document.documentElement;
  const ease = getComputedStyle(root).getPropertyValue("--ease-bloom").trim() || "ease-out";
  const from = location.pathname;
  let removed = false;
  const clearEntrance = () => { delete root.dataset.wipe; root.style.removeProperty("--wipe-color"); };
  const remove = () => { if (!removed) { removed = true; cover.remove(); clearEntrance(); } };
  const giveUp = window.setTimeout(remove, WIPE.giveUpMs);

  blob.grow(WIPE.bloomMs, ease).then(() => {
    if (removed) return;
    // Covered: set the case study's entrance start positions (sheet below the screen, hero text hidden, page
    // behind in the wipe colour), change page underneath, and wait for it to show (two frames after the URL changes).
    cover.style.background = color; // solid behind the blob, so no corner can peek through during the swap
    root.style.setProperty("--wipe-color", color);
    root.dataset.wipe = "enter";
    navigate();
    const wait = () => {
      if (removed) return;
      if (location.pathname === from) return void requestAnimationFrame(wait);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.clearTimeout(giveUp);
        const sheet = [...document.querySelectorAll<HTMLElement>(".cs-sheet")].find((el) => el.getClientRects().length);
        if (sheet) {
          // Reveal: what's under the cover now looks exactly like the cover (hero and backdrop in the same colour,
          // nothing else showing), so drop it and play the entrance: the sheet slides up, the hero text fades in.
          cover.remove();
          removed = true;
          root.dataset.wipe = "play";
          // Back to normal once the whole entrance (slide, then the text fades) has played.
          const done = () => { if (root.dataset.wipe === "play") clearEntrance(); };
          requestAnimationFrame(() => {
            const entrance = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName.startsWith("cs-"));
            Promise.allSettled(entrance.map((a) => a.finished)).then(done);
          });
          window.setTimeout(done, WIPE.entranceMaxMs); // in case they never finish
          return;
        }
        // Not a case study (e.g. the password page for a protected one): shrink the blob back the way it came.
        clearEntrance();
        cover.style.background = "";
        blob.shrink(WIPE.shrinkMs, WIPE.shrinkEase).then(remove, remove);
      }));
    };
    requestAnimationFrame(wait);
  }, remove);
}

export function BloomLink({ href, accent, className, style, children }: {
  href: string; accent: string; className?: string; style?: CSSProperties; children: ReactNode;
}) {
  const router = useRouter();
  const at = useRef<{ x: number; y: number } | null>(null);
  return (
    <Link
      href={href}
      className={className}
      style={style}
      onClick={(e) => {
        // Keyboard activation has no pointer position: bloom from the link's centre.
        const r = e.currentTarget.getBoundingClientRect();
        at.current = e.detail === 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: e.clientX, y: e.clientY };
      }}
      onNavigate={(e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        if (document.querySelector(".bloom-wipe")) return; // already wiping (double click)
        const p = at.current ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        wipe(p.x, p.y, `var(--${accent})`, () => router.push(href));
      }}
    >
      {children}
    </Link>
  );
}
