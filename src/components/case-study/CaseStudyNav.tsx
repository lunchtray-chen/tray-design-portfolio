"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Shape } from "../Shape";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { useCaseStudy } from "./CaseStudyContext";
import { Arrowed } from "../Arrowed";

/**
 * Sticky left column (≥900px; hidden below): breadcrumb, PARTS list (tabbed case studies), and "On this page"
 * with a scroll-spy. The active section gets the hand-drawn star in the page's accent.
 */
export function CaseStudyNav({ title }: { title: string }) {
  const { parts, part, setPart, toc } = useCaseStudy();
  const [active, setActive] = useScrollSpy(toc.map((s) => s.id));
  return (
    <aside className="case-nav">
      <nav aria-label="Breadcrumb" className="case-nav__crumb">
        <Link href="/#work"><Arrowed back>Works</Arrowed></Link>
        <span aria-hidden="true">/</span>
        <span className="case-nav__crumb-current">{title}</span>
      </nav>
      {parts.length > 0 && (
        <div className="case-nav__parts">
          <span className="t-label">Parts</span>
          {parts.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === part}
              className="case-nav__part"
              onClick={() => {
                setPart(p.id, { scroll: true });
                setActive(toc.find((t) => t.part === p.id)?.id ?? active);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <nav aria-label="On this page" className="case-nav__toc">
        {toc.map((s) => {
          const on = s.id === active;
          return (
            <a key={s.id} href={`#${s.id}`} aria-current={on ? "location" : undefined} onClick={() => setActive(s.id)}>
              <Shape name="star" size={14} rotate={-12} color={on ? "var(--accent)" : "transparent"} />
              {s.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}

/**
 * The long white pill switcher under the Overview (e.g. UI/UX · Physical Design · Illustration). The accent pill is
 * a second copy of the labels (white on accent) laid exactly over the gray ones and clipped to the pressed button;
 * sliding the clip moves the pill, and letters turn white precisely where it covers them, with no colour fade.
 * The clip is measured from the pressed button, so it follows the tabs when they wrap on mobile. Until it's placed
 * (before hydration) the pressed button paints its own accent background instead.
 */
export function PartSwitcher() {
  const { parts, part, setPart } = useCaseStudy();
  const track = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const t = track.current, el = pill.current;
    if (!t || !el) return;
    const place = () => {
      const b = t.querySelector<HTMLElement>('button[aria-pressed="true"]');
      if (!b) return;
      const right = t.clientWidth - b.offsetLeft - b.offsetWidth;
      const bottom = t.clientHeight - b.offsetTop - b.offsetHeight;
      el.style.clipPath = `inset(${b.offsetTop}px ${right}px ${bottom}px ${b.offsetLeft}px round 999px)`;
      if (!t.dataset.ready) {
        t.dataset.ready = "true";
        requestAnimationFrame(() => el.classList.add("is-sliding")); // no slide on the first placement
      }
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(t);
    return () => ro.disconnect();
  }, [part]);
  return (
    <div id="parts" className="part-switcher">
      <div ref={track} role="group" aria-label="Case study part" className="part-switcher__track">
        {parts.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === part} onClick={() => setPart(p.id)} className="part-switcher__btn">
            {p.label}
          </button>
        ))}
        <div ref={pill} aria-hidden="true" className="part-switcher__pill">
          {parts.map((p) => <span key={p.id} className="part-switcher__btn">{p.label}</span>)}
        </div>
      </div>
    </div>
  );
}

/** One part of a tabbed case study. Hidden parts stay in the HTML (for search engines) but not on screen. */
export function Part({ id, children }: { id: string; label: string; children: ReactNode }) {
  const { part } = useCaseStudy();
  return (
    <div className="cs-part" data-part={id} hidden={part !== id}>
      {children}
    </div>
  );
}
