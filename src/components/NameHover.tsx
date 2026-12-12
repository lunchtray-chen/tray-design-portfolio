"use client";

import { useEffect, useRef, useState } from "react";

const SYMBOLS = ["&", "%", "★", "@", "#", "*", "✦", "?", "§", "¶", "♥", "+"];
const COLORS = ["var(--tangerine)", "var(--teal)", "var(--golden)", "var(--coral)", "var(--avocado)"];

type Over = Record<number, { s: number; c: number; r: number }>;

/** Hero name: each hovered letter turns into a random coloured symbol, then turns back ~0.9s after you leave it. */
export function NameHover({ name }: { name: string }) {
  const [over, setOver] = useState<Over>({});
  const timers = useRef<Record<number, number>>({});
  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  const enter = (i: number) => {
    clearTimeout(timers.current[i]);
    setOver((o) => {
      let s = Math.floor(Math.random() * SYMBOLS.length);
      if (o[i] && s === o[i].s) s = (s + 1) % SYMBOLS.length;
      return { ...o, [i]: { s, c: Math.floor(Math.random() * COLORS.length), r: Math.round(Math.random() * 30 - 15) } };
    });
  };
  const leave = (i: number) => {
    clearTimeout(timers.current[i]);
    timers.current[i] = window.setTimeout(() => setOver((o) => {
      const n = { ...o };
      delete n[i];
      return n;
    }), 900);
  };

  return (
    <h1 className="t-display-96 name-hover" aria-label={name}>
      {[...name].map((ch, i) => {
        const space = ch === " ";
        const o = over[i];
        return (
          <span
            key={i}
            aria-hidden="true"
            className="name-hover__char"
            style={{ width: space ? "0.26em" : undefined }}
            onPointerEnter={space ? undefined : () => enter(i)}
            onPointerLeave={space ? undefined : () => leave(i)}
          >
            <span className="name-hover__glyph" style={{ opacity: o ? 0 : 1 }}>{ch}</span>
            <span
              className="name-hover__sym"
              style={{
                color: o ? COLORS[o.c] : undefined,
                opacity: o ? 1 : 0,
                transform: o ? `translate(-50%,-50%) scale(1) rotate(${o.r}deg)` : "translate(-50%,-50%) scale(.3)",
              }}
            >
              {o ? SYMBOLS[o.s] : ""}
            </span>
          </span>
        );
      })}
    </h1>
  );
}
