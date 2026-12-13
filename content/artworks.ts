/**
 * Artworks gallery. Order here = order on the page.
 *
 * Images go in /public/images/artworks/, exported at 2× their displayed size. Leave `image` out for an empty
 * placeholder slot.
 *
 * Layout: each featured piece gets a row with small cards stacked beside it (2 if the featured piece is portrait,
 * 1 if landscape), followed by a row of three columns with the same stack depth.
 */
export type Medium = "illustration" | "graphic" | "3d";
export type Accent = "tangerine" | "teal" | "sky" | "avocado" | "coral" | "golden";

export type Artwork = {
  title: string;
  year: string;
  medium: Medium;
  /** e.g. "/images/artworks/moth.png". */
  image?: string;
  /** Width / height, e.g. "4 / 5" (or the pixel size, "2242 / 1375"). Keep the real ratio so nothing is cropped. */
  aspect: string;
  /** What the image shows, for screen readers. */
  alt: string;
  /** One line on the back: what it was for, the idea and the tools. */
  description: string;
  /** 1–3 process images stacked on the back (featured pieces: 3). Leave `src` out for a placeholder. */
  process: { src?: string; alt?: string }[];
  /** Makes it a big featured card in this colour, with optional text after the slash and a line under the title. */
  featured?: { accent: Accent; details?: string; line?: string };
};

export const MEDIUM_FILTERS: { id: Medium | "all"; label: string }[] = [
  { id: "all", label: "All Works" },
  { id: "illustration", label: "Illustration" },
  { id: "graphic", label: "Graphic design" },
  { id: "3d", label: "3D" },
];

// Placeholder helpers: remove as real pieces go in.
const desc = "[What it was for, the idea and the tools.]";
const slots = (n: number) => Array.from({ length: n }, () => ({}));

export const artworks: Artwork[] = [
  {
    title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", description: desc, process: slots(3),
    featured: { accent: "tangerine", details: "[Other details]", line: "[One short line about this piece]" },
  },
  { title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "3 / 4", alt: "", description: desc, process: slots(2) },
  { title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "1 / 1", alt: "", description: desc, process: slots(1) },
  { title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "2 / 3", alt: "", description: desc, process: slots(2) },
  {
    title: "[Title]", year: "[YEAR]", medium: "illustration",
    image: "/images/artworks/test.png", aspect: "2242 / 1375",
    alt: "Illustration of a dark-haired, blonde-streaked character with pink eyes and red nails, hand at their chin, against a pale pastel background with sparkles.",
    description: desc, process: slots(1),
  },
  { title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "1 / 1", alt: "", description: desc, process: slots(1) },
  { title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", description: desc, process: slots(2) },
  { title: "[Title]", year: "[YEAR]", medium: "3d", aspect: "3 / 2", alt: "", description: desc, process: slots(1) },
  { title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "2 / 3", alt: "", description: desc, process: slots(2) },
  { title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "3 / 4", alt: "", description: desc, process: slots(2) },
  {
    title: "[Title]", year: "[YEAR]", medium: "3d", aspect: "16 / 10", alt: "", description: desc, process: slots(3),
    featured: { accent: "teal", details: "[Other details]", line: "[One short line about this piece]" },
  },
  { title: "[Title]", year: "[YEAR]", medium: "graphic", aspect: "4 / 3", alt: "", description: desc, process: slots(1) },
  { title: "[Title]", year: "[YEAR]", medium: "3d", aspect: "1 / 1", alt: "", description: desc, process: slots(1) },
  { title: "[Title]", year: "[YEAR]", medium: "illustration", aspect: "4 / 5", alt: "", description: desc, process: slots(2) },
];
