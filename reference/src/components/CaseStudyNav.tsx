import shapes from "../data/shape-paths.json";
import { useScrollSpy } from "../hooks/useScrollSpy";

export type Part = { id: string; label: string; sections: { id: string; label: string }[] };

/**
 * Sticky left column of a case study (desktop ≥900px; stacks above the article on mobile):
 * breadcrumb, optional PARTS switcher (tabbed case studies), and "On this page" with a scroll-spy.
 * The active section gets the hand-drawn star in the page's accent colour.
 */
export function CaseStudyNav({ project, parts, part, onPart, accent, accentDeep, sections }: {
  project: string; parts?: Part[]; part?: string; onPart?: (id: string) => void;
  accent: string; accentDeep: string; sections: { id: string; label: string }[];
}) {
  const [active, setActive] = useScrollSpy(sections.map(s => s.id));
  return (
    <aside className="case-nav">
      <nav aria-label="Breadcrumb" className="case-nav__crumb"><a href="/">← Works</a><span aria-hidden="true">/</span><span>{project}</span></nav>
      {parts && (
        <div className="case-nav__parts">
          <span className="t-label">Parts</span>
          {parts.map(p => (
            <button key={p.id} type="button" aria-pressed={p.id === part}
              onClick={() => { onPart?.(p.id); document.getElementById("parts")?.scrollIntoView({ behavior: "smooth" }); }}
              className="case-nav__part" style={p.id === part ? { background: "var(--tangerine-tint)", color: "var(--tangerine-deep)", fontWeight: 600 } : undefined}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <nav aria-label="On this page" className="case-nav__toc">
        {sections.map(s => (
          <a key={s.id} href={`#${s.id}`} aria-current={s.id === active ? "location" : undefined} onClick={() => setActive(s.id)}
             style={{ color: s.id === active ? accentDeep : "var(--gray-600)" }}>
            <svg viewBox="0 0 200 200" aria-hidden="true" width={14} height={14} style={{ overflow: "visible", transform: "rotate(-12deg)" }}>
              <path d={(shapes as Record<string, string>).star} fill={s.id === active ? accent : "transparent"} />
            </svg>
            {s.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

/** The long white pill switcher under the Overview (UI/UX · Physical Design · Illustration). */
export function PartSwitcher({ parts, part, onPart }: { parts: Part[]; part: string; onPart: (id: string) => void }) {
  return (
    <div id="parts" className="part-switcher">
      <span className="t-label">This project has three parts — pick one</span>
      <div role="group" aria-label="Case study part" className="part-switcher__track">
        {parts.map(p => (
          <button key={p.id} type="button" aria-pressed={p.id === part} onClick={() => onPart(p.id)}
            className="part-switcher__btn" style={p.id === part ? { background: "var(--tangerine)", color: "#fff" } : undefined}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
