import Link from "next/link";
import { Header } from "../Header";
import { Shape, shapesVisibleOn, type ShapeName } from "../Shape";
import type { Project } from "@/lib/content";
import { Arrowed } from "../Arrowed";

/**
 * Shapes in the hero's bottom-right corner (in Tray's colours), placed as on the screens. A shape whose main colour
 * is the study's accent would vanish into the hero, so it's swapped for the next unused one from SPARE.
 */
const HERO_SHAPES: { name: ShapeName; right: number; bottom: number; size: number; rotate: number }[] = [
  { name: "orange", right: 0, bottom: 0, size: 260, rotate: 0 },
  { name: "flower", right: 210, bottom: 0, size: 240, rotate: 12 },
  { name: "star", right: 120, bottom: 200, size: 200, rotate: -14 },
  { name: "peas", right: 400, bottom: 0, size: 150, rotate: -10 },
  { name: "blueberry-1", right: 60, bottom: 250, size: 90, rotate: 0 },
];
const SPARE: ShapeName[] = ["lemon", "avocado", "peach", "tomato", "carrot"];

function heroShapes(accent: string) {
  const ok = (n: ShapeName) => shapesVisibleOn(`var(--${accent})`, [n]).length > 0;
  const spare = SPARE.filter(ok);
  return HERO_SHAPES.map((s) => (ok(s.name) ? s : { ...s, name: spare.shift() ?? s.name }));
}

export function CaseStudyHero({ project }: { project: Project }) {
  const meta = [["Role", project.role], ["Timeline", project.timeline], ["Team", project.team]];
  return (
    <section className="cs-hero">
      <div aria-hidden="true" className="cs-hero__shapes">
        {heroShapes(project.accent).map((s) => (
          <Shape key={s.name} name={s.name} size={s.size} rotate={s.rotate}
            style={{ position: "absolute", right: s.right, bottom: s.bottom }} />
        ))}
      </div>
      <div className="container">
        <Header active="works" onAccent />
      </div>
      <div className="container">
        <div className="cs-hero__intro">
          <Link href="/#work" className="cs-hero__back"><Arrowed back>All work</Arrowed></Link>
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
