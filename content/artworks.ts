/**
 * Artworks gallery. Order here = order on the page. Replace [bracketed] placeholders and add `image` paths
 * (put files in /public/images/artworks/). Images should be exported at 2× their displayed size.
 *
 * Layout (from the screen): each featured piece gets a row with small cards stacked beside it (2 if the featured
 * piece is portrait, 1 if landscape), followed by a row of three columns with the same stack depth.
 */
export type Medium = "illustration" | "graphic" | "3d";
export type Tint = "tangerine" | "golden" | "teal" | "coral" | "sky" | "avocado";
export type BackImage = { src?: string; alt?: string; label: string };

export type Artwork = {
  slug: string;
  title: string;
  year: string;
  medium: Medium;
  /** e.g. "4 / 5". Keep the real aspect ratio of the piece. */
  aspect: string;
  image?: string;
  alt: string;
  /** Placeholder background until `image` is set. */
  tint?: Tint;
  /** Placeholder label until `image` is set. */
  label?: string;
  /** One line on the back: what it was for, the idea and the tools. */
  description: string;
  /** 1–3 process images stacked on the back (featured pieces: 3). */
  backImages: BackImage[];
  featured?: boolean;
  /** Featured only: shown after the slash in the title, and a one-liner under it. */
  details?: string;
  line?: string;
  /** Featured only: the front card colour. */
  accent?: "tangerine" | "teal" | "sky" | "avocado" | "coral" | "golden";
};

export const MEDIUM_FILTERS: { id: Medium | "all"; label: string }[] = [
  { id: "all", label: "All Works" },
  { id: "illustration", label: "Illustration" },
  { id: "graphic", label: "Graphic design" },
  { id: "3d", label: "3D" },
];

const desc = "[What it was for, the idea and the tools.]";
const two = (a = "Sketch", b = "Detail"): BackImage[] => [{ label: a }, { label: b }];
const one = (a = "Sketch"): BackImage[] => [{ label: a }];
const three: BackImage[] = [{ label: "Sketch" }, { label: "Work in progress" }, { label: "Final detail" }];

export const artworks: Artwork[] = [
  { slug: "featured-1", featured: true, accent: "tangerine", title: "[Title]", details: "[Other details]", line: "[One short line about this piece]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", label: "Featured piece (portrait)", description: desc, backImages: three },
  { slug: "piece-1", title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "3 / 4", alt: "", tint: "tangerine", label: "Illustration", description: desc, backImages: two() },
  { slug: "piece-2", title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "1 / 1", alt: "", tint: "sky", label: "Poster", description: desc, backImages: one() },
  { slug: "piece-3", title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "2 / 3", alt: "", tint: "teal", label: "Poster", description: desc, backImages: two() },
  { slug: "piece-4", title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "16 / 10", alt: "", tint: "coral", label: "Graphic design", description: desc, backImages: one() },
  { slug: "piece-5", title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "1 / 1", alt: "", tint: "teal", label: "Illustration", description: desc, backImages: one() },
  { slug: "piece-6", title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", tint: "golden", label: "Illustration", description: desc, backImages: two() },
  { slug: "piece-7", title: "[Title]", year: "[YEAR]", medium: "3d", aspect: "3 / 2", alt: "", tint: "coral", label: "3D render", description: desc, backImages: one() },
  { slug: "piece-8", title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "2 / 3", alt: "", tint: "avocado", label: "Poster", description: desc, backImages: two() },
  { slug: "piece-9", title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "3 / 4", alt: "", tint: "sky", label: "Illustration", description: desc, backImages: two() },
  { slug: "featured-2", featured: true, accent: "teal", title: "[Title]", details: "[Other details]", line: "[One short line about this piece]", year: "[YEAR]", medium: "3d", aspect: "16 / 10", alt: "", label: "Featured piece (landscape)", description: desc, backImages: three },
  { slug: "piece-10", title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "4 / 3", alt: "", tint: "tangerine", label: "Type study", description: desc, backImages: one() },
  { slug: "piece-11", title: "[Title]", year: "[YEAR]", medium: "3d", aspect: "1 / 1", alt: "", tint: "golden", label: "3D render", description: desc, backImages: one() },
  { slug: "piece-12", title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", tint: "avocado", label: "Illustration", description: desc, backImages: two() },
];
