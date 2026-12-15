/**
 * About page copy. Replace [bracketed] placeholders. Portrait images go in /public/images/about/.
 */
export type Keyword = { word: string; image?: string; alt?: string; caption: string; tint: "sky" | "tangerine" | "golden" | "coral" | "teal" | "avocado" };

export const about = {
  title: "Hi, I’m Tray.",
  lead: "[One sentence on what you do and who you do it for.]",
  paragraphs: [
    "[A paragraph on how you work: how you approach problems, who you like working with, what you care about getting right.]",
    "[A paragraph that’s more you: where you’re from, what you draw, what you’re learning, what you do on a Saturday.]",
  ],
  keywords: [
    { word: "Multidisciplinary", caption: "[Caption for “Multidisciplinary”]", tint: "sky" },
    { word: "A Poet", caption: "[Caption for “A Poet”]", tint: "tangerine" },
    { word: "Always Making Things", caption: "[Caption for “Always Making Things”]", tint: "golden" },
    { word: "A Lover Of My Friends", caption: "[Caption for “A Lover Of My Friends”]", tint: "coral" },
  ] satisfies Keyword[] as Keyword[],
  /** Illustration in the bottom-right of the "Find me on" block. */
  findMeImage: undefined as string | undefined,
  experience: [
    { year: "2026", org: "Stanford Arbor Live", role: "Graphic Designer" },
    { year: "2026", org: "Artifex Tinkers", role: "Product Design Intern" },
    { year: "2025", org: "Quantum AI Institute", role: "Product Design Intern" },
    { year: "2024", org: "[School]", role: "[Degree]" },
  ],
};
