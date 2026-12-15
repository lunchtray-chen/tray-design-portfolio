/**
 * Link text with an arrow ("Read case study →", "← All work"). Hovering or focusing the surrounding link/button
 * underlines the text and nudges the arrow in its direction (see "Links" in globals.css), so every arrow link on
 * the site reacts the same way, whether the whole card or just the text is the link.
 */
export function Arrowed({ children, back = false }: { children: React.ReactNode; back?: boolean }) {
  const arrow = <span aria-hidden="true" className="arrowed__arrow">{back ? "←" : "→"}</span>;
  return (
    <span className={`arrowed${back ? " arrowed--back" : ""}`}>
      {back && <>{arrow} </>}
      <span className="arrowed__text">{children}</span>
      {!back && <> {arrow}</>}
    </span>
  );
}
