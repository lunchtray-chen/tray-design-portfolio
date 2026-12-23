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
// Recently resized images, so each size is only made once per server instance.
const resized = new Map<string, Buffer>();
const CACHE_ENTRIES = 120;

async function resize(file: string, data: Buffer, w: number) {
  const key = `${file}@${w}`;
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
    const data = await fs.readFile(file);
    const w = Number(new URL(req.url).searchParams.get("w"));
    if (Number.isInteger(w) && w > 0 && w <= MAX_W && RESIZABLE.has(path.extname(file).toLowerCase())) {
      const body = await resize(file, data, w);
      return new Response(new Uint8Array(body), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=3600" } });
    }
    const headers = { "Content-Type": type, "Cache-Control": "private, max-age=3600", "Accept-Ranges": "bytes" };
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
