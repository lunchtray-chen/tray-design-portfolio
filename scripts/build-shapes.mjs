// Packs Tray's hand-drawn shape SVGs (reference/assets/shapes/*.svg) into src/data/shapes.json:
// { "<name>": { w, h, main, paths: [{ d, fill }] } }, each in its own 0 0 w h box. Fills are mapped onto the
// palette tokens (var(--…)) so the shapes stay on-palette; `main` is the shape's dominant colour token (used to
// keep a shape off a background of the same colour). Run after adding or changing a shape: `npm run shapes:build`.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "reference", "assets", "shapes");
const out = path.join(process.cwd(), "src", "data", "shapes.json");
const tokensCss = fs.readFileSync(path.join(process.cwd(), "src", "styles", "tokens.css"), "utf8");

// Every colour token in tokens.css, by hex value.
const TOKENS = {};
for (const m of tokensCss.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) TOKENS[m[2].toUpperCase()] ??= m[1];

const name = (file) => file.replace(/\.svg$/, "").trim().toLowerCase().replace(/\s+/g, "-");
/** Rough area of a path: its bounding box (enough to tell a seed from the fruit). */
const bboxArea = (d) => {
  const n = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
};

const shapes = {};
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).sort()) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const vb = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!vb) throw new Error(`${file}: expected viewBox="0 0 w h"`);
  const paths = [...src.matchAll(/<path\b([^>]*)\/?>/g)].map(([, attrs]) => {
    const d = attrs.match(/\sd="([^"]+)"/)?.[1];
    const hex = attrs.match(/\sfill="(#[0-9a-fA-F]{6})"/)?.[1]?.toUpperCase();
    if (!d || !hex) throw new Error(`${file}: every <path> needs d and a #rrggbb fill`);
    const token = TOKENS[hex];
    if (!token) throw new Error(`${file}: fill ${hex} isn't a colour in src/styles/tokens.css`);
    return { d, fill: `var(--${token})` };
  });
  if (!paths.length) throw new Error(`${file}: no <path>s`);
  const byFill = {};
  for (const p of paths) byFill[p.fill] = (byFill[p.fill] ?? 0) + bboxArea(p.d);
  const main = Object.entries(byFill).sort((a, b) => b[1] - a[1])[0][0];
  shapes[name(file)] = { w: Number(vb[1]), h: Number(vb[2]), main, paths };
}
fs.writeFileSync(out, JSON.stringify(shapes, null, 1) + "\n");
console.log(`[shapes] ${Object.keys(shapes).length} shapes → ${path.relative(process.cwd(), out)}`);
