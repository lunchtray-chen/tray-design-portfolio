"use client";

import { useEffect, useState } from "react";
import { Lightbox, type LightboxItem } from "../artworks/Lightbox";

// Real images in the article body (not the hero cover, placeholders, videos or the next-project card).
const ZOOMABLE = ".cs-article .image-slot[data-src]";

/**
 * Click (or Tab to and press Enter on) an image in a case study to see it large, in the same lightbox as the
 * artworks. The arrows step through the images in the part being read. Each image is shown at its own shape, so a
 * cropped slot shows the whole picture.
 */
export function CaseStudyLightbox() {
  const [view, setView] = useState<{ items: LightboxItem[]; index: number } | null>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".case-study");
    if (!root) return;
    root.querySelectorAll<HTMLElement>(ZOOMABLE).forEach((el) => {
      const alt = el.querySelector("img")?.alt;
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", alt ? `Enlarge image: ${alt}` : "Enlarge image");
      el.classList.add("is-zoomable");
    });

    const open = (slot: HTMLElement) => {
      // The images showing now (other parts of a tabbed study are hidden), in page order.
      const slots = [...root.querySelectorAll<HTMLElement>(ZOOMABLE)].filter((el) => el.getClientRects().length);
      const index = slots.indexOf(slot);
      if (index < 0) return;
      setView({ index, items: slots.map((el) => {
        const img = el.querySelector("img");
        const real = img && img.naturalWidth ? `${img.naturalWidth} / ${img.naturalHeight}` : null;
        return { image: el.dataset.src, alt: img?.alt ?? "", aspect: real ?? (el.style.aspectRatio || "16 / 9"), thumbSizes: el.dataset.sizes };
      }) });
    };
    const slotOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>(ZOOMABLE) : null);
    const onClick = (e: MouseEvent) => { const s = slotOf(e.target); if (s) open(s); };
    const onKey = (e: KeyboardEvent) => {
      const s = slotOf(e.target);
      if (s && e.target === s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(s); }
    };
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKey);
    return () => { root.removeEventListener("click", onClick); root.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <Lightbox items={view?.items ?? []} index={view?.index ?? null} noun="image"
      onIndex={(index) => setView((v) => v && { ...v, index })} onClose={() => setView(null)} />
  );
}
