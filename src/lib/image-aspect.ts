import "server-only";
import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

/**
 * The real width / height of an image on disk, as an `aspect` ("4608 / 3072"), so <Img> doesn't need one typed in.
 * `/media/...` images are in /private, everything else in /public. Read synchronously (only the file's header is
 * parsed) so it finishes during prerendering, and remembered per version of the file (a file replaced under the same
 * name is measured again). Undefined if the file can't be read.
 */
const seen = new Map<string, string | undefined>();

export function imageAspect(src: string): string | undefined {
  let aspect: string | undefined;
  let key = src;
  try {
    const clean = decodeURIComponent(src.split(/[?#]/)[0]);
    const file = clean.startsWith("/media/")
      ? path.join(process.cwd(), "private", clean.slice("/media/".length))
      : path.join(process.cwd(), "public", clean);
    const stat = fs.statSync(file);
    key = `${file}:${stat.mtimeMs}:${stat.size}`;
    if (seen.has(key)) return seen.get(key);
    const { width, height, orientation } = imageSize(fs.readFileSync(file));
    // Photos rotated by their EXIF orientation (5–8) display with width and height swapped.
    const turned = orientation !== undefined && orientation >= 5;
    if (width && height) aspect = turned ? `${height} / ${width}` : `${width} / ${height}`;
  } catch {
    aspect = undefined;
  }
  seen.set(key, aspect);
  return aspect;
}
