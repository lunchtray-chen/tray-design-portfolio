"use client";

import Link from "next/link";
import type { ReactNode } from "react";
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

/** The long white pill switcher under the Overview (e.g. UI/UX · Physical Design · Illustration). */
export function PartSwitcher() {
  const { parts, part, setPart } = useCaseStudy();
  return (
    <div id="parts" className="part-switcher">
      <div role="group" aria-label="Case study part" className="part-switcher__track">
        {parts.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === part} onClick={() => setPart(p.id)} className="part-switcher__btn">
            {p.label}
          </button>
        ))}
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
