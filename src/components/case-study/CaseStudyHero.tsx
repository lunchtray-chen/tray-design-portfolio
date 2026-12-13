import Link from "next/link";
import { Header } from "../Header";
import { Shape, type ShapeName } from "../Shape";
import type { Project } from "@/lib/content";
import type { Accent } from "@/lib/schema";

/** Shapes in the hero's bottom-right corner, from the screens. Colours swap if they'd vanish into the accent. */
const HERO_SHAPES: { name: ShapeName; color: Accent | "paper"; right: number; bottom: number; size: number; rotate: number }[] = [
  { name: "pebble", color: "teal", right: 0, bottom: 0, size: 260, rotate: 0 },
  { name: "flower", color: "sky", right: 210, bottom: 0, size: 240, rotate: 12 },
  { name: "star", color: "golden", right: 120, bottom: 200, size: 200, rotate: -14 },
  { name: "scallop", color: "paper", right: 400, bottom: 0, size: 150, rotate: -10 },
  { name: "bead", color: "tangerine", right: 60, bottom: 250, size: 90, rotate: 0 },
];
const SWAP: Partial<Record<Accent, Accent>> = { teal: "coral", sky: "avocado", golden: "tangerine", tangerine: "avocado" };

export function CaseStudyHero({ project }: { project: Project }) {
  const meta = [["Role", project.role], ["Timeline", project.timeline], ["Team", project.team]];
  return (
    <section className="cs-hero">
      <div aria-hidden="true" className="cs-hero__shapes">
        {HERO_SHAPES.map((s) => {
          const c = s.color === project.accent ? SWAP[s.color] ?? "paper" : s.color;
          return (
            <Shape key={s.name} name={s.name} color={`var(--${c})`} size={s.size} rotate={s.rotate}
              style={{ position: "absolute", right: s.right, bottom: s.bottom }} />
          );
        })}
      </div>
      <div className="container">
        <Header active="works" onAccent />
      </div>
      <div className="container">
        <div className="cs-hero__intro">
          <Link href="/#work" className="cs-hero__back">← All work</Link>
          <h1 className="t-display-96">{project.title}</h1>
          <p className="t-lead">{project.summary ?? project.oneLiner}</p>
          <dl className="cs-hero__meta">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="t-label">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
