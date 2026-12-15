"use client";

import { useEffect, useRef } from "react";
import { ImageSlot } from "../ImageSlot";
import { CARD_SIZES, FEATURE_SIZES, mediumLabel } from "./ArtworkCard";
import type { Artwork } from "@content/artworks";

const SWIPE_PX = 50; // horizontal drag that counts as a swipe on touch screens
const CHROME_H = 168; // vertical room taken by padding + caption (matches .lightbox__figure in artworks.css)
const CHROME_W = 208; // horizontal room taken by padding + the two arrow buttons on wide screens

const ratio = (art: Artwork) => {
  const [w, h] = art.aspect.split("/").map(Number);
  return w && h ? w / h : 1;
};

/** The width (CSS px) the piece is shown at, so the browser fetches an image that size instead of 2–4× bigger. */
function shownWidth(art: Artwork) {
  const phone = window.innerWidth < 640;
  const maxW = window.innerWidth - (phone ? 32 : CHROME_W);
  const maxH = window.innerHeight - (phone ? 260 : CHROME_H);
  return Math.max(200, Math.round(Math.min(maxW, maxH * ratio(art))));
}

/**
 * Artwork shown large over the page. A native <dialog> (so Esc closes it, focus stays inside and returns to the
 * card afterwards). ← / → buttons, arrow keys and swipes step through `items`, wrapping at the ends; clicking the
 * backdrop closes it.
 *
 * Loading: the grid's copy of the image (already in the browser cache) shows instantly underneath, and a sharper
 * copy sized to the screen loads over it. The previous and next pieces are fetched in the background.
 */
export function Lightbox({ items, index, onIndex, onClose }: {
  items: Artwork[]; index: number | null; onIndex: (i: number) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const open = index !== null && items.length > 0;
  const n = items.length;
  const go = (step: number) => index !== null && onIndex((index + step + n) % n);

  // Open/close the dialog with the state, and keep the page behind from scrolling while it's up.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.focus(); // the dialog itself, not the close button (which Safari would draw a focus ring around)
    }
    if (!open && d.open) d.close();
    document.documentElement.classList.toggle("has-lightbox", open);
    return () => document.documentElement.classList.remove("has-lightbox");
  }, [open]);

  if (!open) return <dialog ref={dialog} className="lightbox" onClose={onClose} />;
  const art = items[index];
  const neighbours = n > 1 ? [items[(index + 1) % n], items[(index - 1 + n) % n]] : [];

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={art.title}
      tabIndex={-1}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} // the backdrop / empty space
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      }}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }}
    >
      <button type="button" className="lightbox__btn lightbox__close" aria-label="Close" onClick={onClose}>
        <Icon d="M6 6l12 12M18 6L6 18" />
      </button>

      <div className="lightbox__stage" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        {n > 1 && (
          <button type="button" className="lightbox__btn lightbox__prev" aria-label="Previous artwork" onClick={() => go(-1)}>
            <Icon d="M15 5l-7 7 7 7" />
          </button>
        )}
        <figure key={index} className="lightbox__figure" style={{ ["--ar" as string]: ratio(art) }}>
          <div className="lightbox__media">
            <ImageSlot src={art.image} alt="" aspect={art.aspect} label={mediumLabel(art)} tone="dark" radius="var(--r-tile)"
              sizes={art.featured ? FEATURE_SIZES : CARD_SIZES} eager />
            {art.image && (
              <ImageSlot src={art.image} alt={art.alt} aspect={art.aspect} tone="none" radius="var(--r-tile)"
                className="lightbox__sharp" sizes={`${shownWidth(art)}px`} eager />
            )}
          </div>
          <figcaption className="lightbox__caption">
            <div className="lightbox__titles">
              <span className="lightbox__title">{art.title}</span>
              <span className="lightbox__desc">{art.description}</span>
            </div>
            <span className="lightbox__meta">{art.year}</span>
          </figcaption>
        </figure>
        {n > 1 && (
          <button type="button" className="lightbox__btn lightbox__next" aria-label="Next artwork" onClick={() => go(1)}>
            <Icon d="M9 5l7 7-7 7" />
          </button>
        )}
      </div>

      {/* Fetch the neighbours now, so stepping to them is instant. */}
      <div aria-hidden="true" className="lightbox__preload">
        {neighbours.map((a, i) => a.image && (
          <ImageSlot key={`${a.image}-${i}`} src={a.image} aspect={a.aspect} tone="none" sizes={`${shownWidth(a)}px`} eager />
        ))}
      </div>
    </dialog>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
