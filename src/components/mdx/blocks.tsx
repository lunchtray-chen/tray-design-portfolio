import { Children, type ReactNode } from "react";
import { Shape, type ShapeName } from "../Shape";
import { ImageSlot } from "../ImageSlot";

/**
 * Building blocks for case-study MDX. See content/work/_TEMPLATE.md for how to use each one.
 */

/** A case-study section. `toc` is the short label in the side nav (defaults to `title`). */
export function Section({ id, title, children }: { id: string; title?: string; toc?: string; children?: ReactNode }) {
  return (
    <section id={id} className="cs-section">
      {title && <h2 className="t-display-32">{title}</h2>}
      {children}
    </section>
  );
}

/** "How might we…" callout in the project accent. */
export function Callout({ children, shape = "star", shapeColor = "var(--golden)" }: { children: ReactNode; shape?: ShapeName; shapeColor?: string }) {
  return (
    <div className="callout">
      <Shape name={shape} color={shapeColor} size={40} rotate={10} />
      <p className="t-display-22">{children}</p>
    </div>
  );
}

type ImpactItem = { value: string; label: string; shape?: ShapeName; color?: string };
const IMPACT_SHAPES: [ShapeName, string, number][] = [["blossom", "var(--golden)", -12], ["flower", "var(--teal)", 8]];

/** The Impact panel: two big numbers, each with a small shape above. */
export function Impact({ id = "impact", items }: { id?: string; toc?: string; items: ImpactItem[] }) {
  return (
    <section id={id} className="cs-impact">
      <div className="impact-panel">
        {items.map((it, i) => {
          const [shape, color, rotate] = IMPACT_SHAPES[i % IMPACT_SHAPES.length];
          return (
            <div key={i} className="impact-panel__item">
              <Shape name={it.shape ?? shape} color={it.color ?? color} size={48} rotate={rotate} />
              <span className="t-display-96">{it.value}</span>
              <span className="impact-panel__label">{it.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Images side by side; they wrap when narrower than `min` px. On mobile, phone screenshots go 2-up. */
export function Row({ children, min = 200 }: { children: ReactNode; min?: number }) {
  return (
    <div className="cs-row" style={{ ["--row-min" as string]: `${min}px` }}>
      {Children.map(children, (c) => c && <div className="cs-row__cell">{c}</div>)}
    </div>
  );
}

/** An image (or labelled placeholder when `src` is omitted). */
export function Img(props: { src?: string; alt?: string; label?: string; aspect?: string; priority?: boolean }) {
  return <ImageSlot {...props} />;
}

export function Caption({ children }: { children: ReactNode }) {
  return <p className="cs-caption">{children}</p>;
}

/** Numbered list of decisions. Children should be <Decision>s. */
export function Decisions({ children }: { children: ReactNode }) {
  // Numbers (01, 02…) come from a CSS counter.
  return (
    <ol className="decisions">
      {Children.map(children, (c) => c && <li>{c}</li>)}
    </ol>
  );
}

export function Decision({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <span className="decisions__n" aria-hidden="true" />
      <div className="decisions__body">
        <span className="decisions__title">{title}</span>
        <div className="decisions__why">{children}</div>
      </div>
    </>
  );
}
