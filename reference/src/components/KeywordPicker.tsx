import { useState, type ReactNode } from "react";

/**
 * About page "I am:" picker. The picture (left column) and the chips (under the bio, right column) live in
 * different places, so this is a hook: render `picture` and `picker` wherever they belong.
 */
export function useKeywordPicker(items: { word: string; image: ReactNode; caption: string }[]) {
  const [i, setI] = useState(0);
  const picture = (
    <figure className="kw-picture" style={{ margin: 0 }}>
      {items[i].image}
      <figcaption className="t-fine" style={{ color: "var(--gray-500)", paddingTop: 12 }}>{items[i].caption}</figcaption>
    </figure>
  );
  const picker = (
    <div className="kw-picker" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <span className="t-display-22">I am:</span>
      <div role="group" aria-label="Pick a word to change the picture" className="chip-row">
        {items.map((it, n) => (
          <button key={it.word} type="button" aria-pressed={n === i} onClick={() => setI(n)} className={`chip${n === i ? " chip--on" : ""}`}>{it.word}</button>
        ))}
      </div>
    </div>
  );
  return { picture, picker };
}
