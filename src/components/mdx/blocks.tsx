import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Shape, shapesVisibleOn, type ShapeName } from "../Shape";
import { ImageSlot } from "../ImageSlot";
import { imageAspect } from "@/lib/image-aspect";

/**
 * Building blocks for case-study MDX. See content/work/_TEMPLATE.md for how to use each one.
 */

/** A case-study section. `toc` is the short label in the side nav (defaults to `title`). */
export function Section({ id, title, children }: { id: string; title?: string; toc?: string; children?: ReactNode }) {
  return (
    <section id={id} className="cs-section">
      {title && <h2 className="t-display-28">{title}</h2>}
      {children}
    </section>
  );
}

/**
 * Separates the summary at the top of a study (overview + final designs) from the process below it: a line in the
 * study's accent. Place it right after the final-designs section.
 */
export function Divider({ label = "The process" }: { label?: string }) {
  return <hr className="cs-divider" aria-label={label} />;
}

/** "How might we…" callout in the project accent, with a shape in Tray's colours (one that shows up on the accent). */
export function Callout({ children, shape, shapeColor, accent }: { children: ReactNode; shape?: ShapeName; shapeColor?: string; accent?: string }) {
  const pick = shape ?? shapesVisibleOn(`var(--${accent})`, ["star", "lemon", "flower"])[0];
  return (
    <div className="callout">
      <Shape name={pick} color={shapeColor} size={40} rotate={10} />
      <p className="t-display-22">{children}</p>
    </div>
  );
}

type ImpactItem = { value: string; label: string; shape?: ShapeName; color?: string };
/** Shapes above the Impact numbers, in order of preference (those that would vanish into the accent are skipped). */
const IMPACT_SHAPES: ShapeName[] = ["lemon", "flower", "star", "orange", "peach"];
const IMPACT_ROTATE = [-12, 8];

/** The Impact panel: two big numbers, each with a small shape above. `accent` is the case study's (page.tsx). */
export function Impact({ id = "impact", items, accent }: { id?: string; toc?: string; items: ImpactItem[]; accent?: string }) {
  const shapes = shapesVisibleOn(`var(--${accent})`, IMPACT_SHAPES);
  return (
    <section id={id} className="cs-impact">
      <div className="impact-panel">
        {items.map((it, i) => {
          return (
            <div key={i} className="impact-panel__item">
              <Shape name={it.shape ?? shapes[i % shapes.length]} color={it.color} size={48} rotate={IMPACT_ROTATE[i % IMPACT_ROTATE.length]} />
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
// The article column (case-study.css: .cs-article max-width, .cs-row gap) and roughly its width on a phone.
const ARTICLE = { max: 820, gap: 16, phone: 342 };

/** How wide each cell of a row ends up, as an <img> `sizes`, so images in a row don't load at full column width. */
function rowSizes(cells: number, min: number) {
  const fit = (width: number, basis: number) => Math.max(1, Math.min(cells, Math.floor((width + ARTICLE.gap) / (basis + ARTICLE.gap))));
  const cols = fit(ARTICLE.max, min);
  const px = Math.ceil((ARTICLE.max - ARTICLE.gap * (cols - 1)) / cols);
  const phoneCols = fit(ARTICLE.phone, min * 0.7); // phones shrink the basis (case-study.css)
  return `(max-width: 639px) ${Math.ceil(100 / phoneCols)}vw, ${px}px`;
}

export function Row({ children, min = 200 }: { children: ReactNode; min?: number }) {
  const sizes = rowSizes(Children.toArray(children).filter(Boolean).length, min);
  return (
    <div className="cs-row" style={{ ["--row-min" as string]: `${min}px` }}>
      {Children.map(children, (c) => c && (
        <div className="cs-row__cell">
          {isValidElement(c) && c.type === Img ? cloneElement(c as ReactElement<ImgProps>, { sizes }) : c}
        </div>
      ))}
    </div>
  );
}

type ImgProps = { src?: string; alt?: string; label?: string; aspect?: string; priority?: boolean; sizes?: string };

/**
 * An image (or labelled placeholder when `src` is omitted). Inside a <Row> it's told its cell's width.
 * Leave out `aspect` and an image takes its file's real shape; set it only to crop to a different one.
 */
export function Img(props: ImgProps) {
  const aspect = props.aspect ?? (props.src ? imageAspect(props.src) : undefined);
  return <ImageSlot {...props} aspect={aspect} />;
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
