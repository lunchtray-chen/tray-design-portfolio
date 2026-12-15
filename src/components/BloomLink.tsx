"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type CSSProperties, type ReactNode } from "react";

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
const NS = "http://www.w3.org/2000/svg";

/** Blooms `color` from (x, y) until it covers the screen, then calls `navigate` and plays the case-study entrance. */
export function wipe(x: number, y: number, color: string, navigate: () => void) {
  const vw = window.innerWidth, vh = window.innerHeight;
  // Big enough that its shortest radius reaches the farthest corner.
  const reach = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
  const size = (reach / BLOB.r) * 200 * 1.08;

  const cover = document.createElement("div");
  cover.className = "bloom-wipe";
  cover.setAttribute("aria-hidden", "true");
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
  document.body.appendChild(cover);

  const root = document.documentElement;
  const ease = getComputedStyle(root).getPropertyValue("--ease-bloom").trim() || "ease-out";
  const from = location.pathname;
  let removed = false;
  const clearEntrance = () => { delete root.dataset.wipe; root.style.removeProperty("--wipe-color"); };
  const remove = () => { if (!removed) { removed = true; cover.remove(); clearEntrance(); } };
  const giveUp = window.setTimeout(remove, WIPE.giveUpMs);

  svg.animate([{ transform: "scale(0)" }, { transform: `scale(1) rotate(${WIPE.spin}deg)` }], {
    duration: WIPE.bloomMs, easing: ease, fill: "forwards",
  }).finished.then(() => {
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
        svg.animate([{ transform: `scale(1) rotate(${WIPE.spin}deg)` }, { transform: "scale(0) rotate(0deg)" }], {
          duration: WIPE.shrinkMs, easing: WIPE.shrinkEase, fill: "forwards",
        }).finished.then(remove, remove);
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
