"use client";

import { useState } from "react";
import { Shape } from "../Shape";
import { ImageSlot } from "../ImageSlot";
import type { Artwork } from "@content/artworks";

const BLOOM_CYCLE = ["tangerine", "teal", "golden", "sky", "avocado", "coral"] as const;
const ON: Record<(typeof BLOOM_CYCLE)[number], string> = {
  tangerine: "var(--white)", teal: "var(--white)", sky: "var(--white)", avocado: "var(--white)", golden: "var(--ink)", coral: "var(--ink)",
};

/**
 * Small artwork card. Click: a hand-drawn blob blooms from the bottom (1.1s) until it covers the card in its
 * accent; the back fades in after .12s. Click again: it shrinks back (0.8s). Several can be open at once.
 * Back = title (22), one line (14), 1–3 stacked images, no year.
 */
export function ArtworkCard({ art, index }: { art: Artwork; index: number }) {
  const [open, setOpen] = useState(false);
  const bloom = BLOOM_CYCLE[index % BLOOM_CYCLE.length];
  return (
    <button type="button" className="artwork-card" aria-pressed={open} onClick={() => setOpen((o) => !o)}>
      <div className="artwork-card__media">
        <ImageSlot src={art.image} alt={art.alt} aspect={art.aspect} label={art.label}
          tone="tint" style={tintVars(art.tint)} sizes="(max-width: 640px) 50vw, 400px" />
        <svg viewBox="0 0 200 200" aria-hidden="true" className="artwork-card__blob" data-open={open}>
          <use href="#shape-bloom" fill={`var(--${bloom})`} />
        </svg>
        <div className="artwork-card__back" data-open={open} style={{ color: ON[bloom] }}>
          <span className="t-display-22">{art.title}</span>
          <p className="t-fine">{art.description}</p>
          <div className="artwork-card__stack">
            {art.backImages.map((b, i) => <BackImg key={i} img={b} />)}
          </div>
        </div>
      </div>
      <div className="artwork-caption">
        <span className="artwork-caption__title">{art.title}</span>
        <span className="t-label">{art.year}</span>
      </div>
    </button>
  );
}

/** Featured piece: accent card with the title inside; blooms Ink, with neon shapes bottom-right on the back. */
export function ArtworkFeature({ art }: { art: Artwork }) {
  const [open, setOpen] = useState(false);
  const accent = art.accent ?? "tangerine";
  return (
    <button type="button" className="artwork-feature" aria-pressed={open} onClick={() => setOpen((o) => !o)}
      style={{ background: `var(--${accent})`, color: ON[accent as keyof typeof ON] ?? "var(--white)" }}>
      <ImageSlot src={art.image} alt={art.alt} aspect={art.aspect} label={art.label} tone="on-accent" sizes="(max-width: 900px) 100vw, 760px" />
      <div className="artwork-feature__caption">
        <div className="artwork-feature__titles">
          <span className="t-display-32">
            {art.title}{art.details && <> <span aria-hidden="true" className="artwork-feature__sep">/</span> <span className="artwork-feature__details">{art.details}</span></>}
          </span>
          {art.line && <span className="artwork-feature__line">{art.line}</span>}
        </div>
        <span className="artwork-feature__year">{art.year}</span>
      </div>
      <svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true" className="artwork-feature__blob" data-open={open}>
        <use href="#shape-bloom" fill="var(--ink)" />
      </svg>
      <div className="artwork-feature__back" data-open={open}>
        <div className="artwork-feature__back-text">
          <span className="t-display-22">{art.title}</span>
          <p className="t-fine">{art.description}</p>
        </div>
        <div className="artwork-feature__stack">
          {art.backImages.map((b, i) => <BackImg key={i} img={b} dark />)}
        </div>
        <div aria-hidden="true" className="artwork-feature__neon">
          <Shape name="star" color="var(--golden)" size={130} rotate={-14} style={{ position: "absolute", right: -30, bottom: -34 }} />
          <Shape name="flower" color="var(--coral)" size={100} rotate={10} style={{ position: "absolute", right: 86, bottom: -40 }} />
          <Shape name="bead" color="var(--sky)" size={60} style={{ position: "absolute", right: 24, bottom: 82 }} />
          <Shape name="scallop" color="var(--avocado)" size={46} rotate={-8} style={{ position: "absolute", right: 120, bottom: 52 }} />
        </div>
      </div>
    </button>
  );
}

function BackImg({ img, dark }: { img: Artwork["backImages"][number]; dark?: boolean }) {
  return (
    <div className="artwork-back-img">
      <ImageSlot src={img.src} alt={img.alt} label={img.label} aspect="auto" tone={dark ? "dark" : "on-accent"}
        radius="var(--r-tile)" style={{ height: "100%" }} sizes="400px" />
    </div>
  );
}

function tintVars(t?: Artwork["tint"]) {
  return t ? { ["--accent-tint" as string]: `var(--${t}-tint)`, ["--accent-deep" as string]: `var(--${t}-deep)` } : undefined;
}
