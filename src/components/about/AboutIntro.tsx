"use client";

import { useState, type ReactNode } from "react";
import { ImageSlot } from "../ImageSlot";
import type { Keyword } from "@content/about";

/** Portrait (left) + bio (right) with the "I am:" picker. Picking a word swaps the picture and caption. */
export function AboutIntro({ keywords, children }: { keywords: Keyword[]; children: ReactNode }) {
  const [i, setI] = useState(0);
  const k = keywords[i];
  return (
    <section className="about-intro">
      <figure className="about-intro__picture" aria-live="polite">
        <ImageSlot key={k.word} src={k.image} alt={k.alt ?? ""} aspect="4 / 5" tone="tint" label={`Photo / drawing: ${k.word}`}
          style={{ ["--accent-tint" as string]: `var(--${k.tint}-tint)`, ["--accent-deep" as string]: `var(--${k.tint}-deep)` }}
          sizes="(max-width: 900px) 100vw, 460px" priority className="about-intro__image" />
        <figcaption className="t-fine">{k.caption}</figcaption>
      </figure>
      <div className="about-intro__bio">
        {children}
        <div className="about-intro__picker">
          <span className="t-display-22">I am:</span>
          <div role="group" aria-label="Pick a word to change the picture" className="chip-row">
            {keywords.map((kw, n) => (
              <button key={kw.word} type="button" aria-pressed={n === i} onClick={() => setI(n)} className="chip">{kw.word}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
