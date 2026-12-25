import fs from "node:fs/promises";
import path from "node:path";

/**
 * Serves images and clips for protected case studies from /private (not /public, so URLs can't be fetched directly).
 * proxy.ts has already checked the unlock cookie before this runs.
 * Use in MDX/frontmatter as `/media/work/<slug>/<file>`.
 *
 * `?w=<px>` returns a photo resized to that width as WebP (ImageSlot asks for the widths it needs, like Next's
 * own image optimizer, which can't be used here because it can't see the unlock cookie). Full-size illustrations
 * are thousands of pixels across, and decoding several at once froze the page for a moment.
 */
const ROOT = path.join(process.cwd(), "private");
const TYPES: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm",
};

const RESIZABLE = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);
const MAX_W = 3840;
// Recently resized images, so each size is only made once per server instance. Keyed by the file's version, so a
// file replaced under the same name is resized afresh.
const resized = new Map<string, Buffer>();
const CACHE_ENTRIES = 120;
// The browser keeps a file for an hour on the live site, where files only change with a deploy. In development it
// asks every time (a cheap "not modified" when the file hasn't changed), so a replaced image shows on reload.
const CACHE_CONTROL = process.env.NODE_ENV === "development" ? "private, no-cache" : "private, max-age=3600";

async function resize(version: string, data: Buffer, w: number) {
  const key = `${version}@${w}`;
  let out = resized.get(key);
  if (!out) {
    const sharp = (await import("sharp")).default;
    out = await sharp(data).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    resized.set(key, out);
    if (resized.size > CACHE_ENTRIES) resized.delete(resized.keys().next().value!);
  }
  return out;
}

export async function GET(req: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path: parts } = await ctx.params;
  const file = path.join(ROOT, ...parts);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!file.startsWith(ROOT + path.sep) || !type) return new Response("Not found", { status: 404 });
  try {
    const stat = await fs.stat(file);
    const w = Number(new URL(req.url).searchParams.get("w"));
    const resizing = Number.isInteger(w) && w > 0 && w <= MAX_W && RESIZABLE.has(path.extname(file).toLowerCase());
    // Changes whenever the file is replaced, even under the same name.
    const version = `${file}:${stat.mtimeMs}:${stat.size}`;
    const etag = `"${stat.mtimeMs.toString(36)}-${stat.size.toString(36)}${resizing ? `-${w}` : ""}"`;
    if (req.headers.get("if-none-match") === etag) {
      return new Response(null, { status: 304, headers: { ETag: etag, "Cache-Control": CACHE_CONTROL } });
    }
    const data = await fs.readFile(file);
    if (resizing) {
      const body = await resize(version, data, w);
      return new Response(new Uint8Array(body), { headers: { "Content-Type": "image/webp", "Cache-Control": CACHE_CONTROL, ETag: etag } });
    }
    const headers = { "Content-Type": type, "Cache-Control": CACHE_CONTROL, ETag: etag, "Accept-Ranges": "bytes" };
    // Video players (Safari in particular) fetch in byte ranges and won't play a clip whose server ignores them.
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (range) {
      const size = data.length;
      let start = range[1] ? Number(range[1]) : NaN;
      let end = range[2] ? Number(range[2]) : size - 1;
      if (Number.isNaN(start)) { start = Math.max(0, size - end); end = size - 1; } // "bytes=-500": the last 500
      end = Math.min(end, size - 1);
      if (start > end || start >= size) {
        return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
      }
      return new Response(data.subarray(start, end + 1), {
        status: 206,
        headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
      });
    }
    return new Response(data, { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
