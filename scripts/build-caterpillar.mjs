// Packs the caterpillar part SVGs (reference/assets/caterpillar-shapes/*.svg) into src/data/caterpillar-parts.json:
// { "<part-key>": { w, h, inner } }, where `inner` is the SVG's inner markup in its own 0 0 w h box.
// Run after changing any part: `npm run caterpillar:build`.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "reference", "assets", "caterpillar-shapes");
const out = path.join(process.cwd(), "src", "data", "caterpillar-parts.json");

const key = (file) =>
  file.replace(/\.svg$/, "").trim().toLowerCase().replace(/\s+/g, "-"); // "antenna clicked 1" → "antenna-clicked-1"

const parts = {};
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).sort()) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const vb = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!vb) throw new Error(`${file}: expected viewBox="0 0 w h"`);
  const k = key(file);
  let inner = src.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim();
  // Mask ids from the design tool must be unique on the page.
  inner = inner.replace(/id="([^"]+)"/g, `id="cat-${k}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#cat-${k}-$1)`);
  // Keep the root's presentation attributes (Figma exports put fill="none" there, which stroked parts rely on).
  const root = src.match(/<svg([^>]*)>/)[1];
  const presentation = [...root.matchAll(/\s(fill|stroke[\w-]*)="([^"]*)"/g)].map((m) => `${m[1]}="${m[2]}"`).join(" ");
  if (presentation) inner = `<g ${presentation}>${inner}</g>`;
  parts[k] = { w: Number(vb[1]), h: Number(vb[2]), inner: inner.replace(/\n/g, "") };
}
fs.writeFileSync(out, JSON.stringify(parts, null, 1) + "\n");
console.log(`[caterpillar] ${Object.keys(parts).length} parts → ${path.relative(process.cwd(), out)}`);
