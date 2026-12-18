/**
 * About page copy. Replace [bracketed] placeholders. Portrait images go in /public/images/about/.
 */
export type Keyword = { word: string; image?: string; alt?: string; caption: string; tint: "sky" | "tangerine" | "golden" | "coral" | "teal" | "avocado" };

export const about = {
  title: "Hey, I’m Tray!",
  lead: "Making visuals interactive, engaging, and truly fun.",
  paragraphs: [
    "I’m a design student at Stanford who’s been drawing for nearly a decade. I'm mainly a designer and artist, but I also love 3D modeling, writing, crocheting, and game development.",
    "Currently, I'm an officer for Stanford's Storyboard Club, a graphic designer for Arbor Live, and occasionally a live artist/poetry reciter for Stanford Modern Music Ensemble. I'm always looking for creative opportunities, so please contact me if you have a project in mind!",
  ],
  keywords: [
    { word: "Multidisciplinary", caption: "[Caption for “Multidisciplinary”]", tint: "sky" },
    { word: "A Poet", caption: "[Caption for “A Poet”]", tint: "tangerine" },
    { word: "An Artist", caption: "[Caption for “Always Making Things”]", tint: "golden" },
    { word: "Lin-Manuel Miranda", caption: "[Caption for “A Lover Of My Friends”]", tint: "coral" },
  ] satisfies Keyword[] as Keyword[],
  /** Illustration in the bottom-right of the "Find me on" block. */
  findMeImage: undefined as string | undefined,
  experience: [
    { year: "2026", org: "Stanford Arbor Live", role: "Graphic Designer" },
    { year: "2026", org: "Artifex Tinkers", role: "Product Design Intern" },
    { year: "2025", org: "Quantum AI Institute", role: "Product Design Intern" },
    { year: "2024", org: "Stanford University", role: "B.S. Design + AI/Digital UX" },
  ],
};
