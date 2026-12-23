/**
 * About page copy. Replace [bracketed] placeholders. Portrait images go in /public/images/about/.
 */
export type Keyword = { word: string; image?: string; alt?: string; caption: string };

export const about = {
  title: "Hey, I’m Tray!",
  lead: "Making visuals interactive, engaging, and truly fun.",
  paragraphs: [
    "I’m a design student at Stanford who’s been drawing for nearly a decade. I'm mainly a designer and artist, but I also love 3D modeling, writing, crocheting, and game development.",
    "Currently, I'm an officer for Stanford's Storyboard Club, a graphic designer for Arbor Live, and occasionally a live artist/poetry reciter for Stanford Modern Music Ensemble. I'm always looking for creative opportunities, so please contact me if you have a project in mind!",
  ],
  keywords: [
    { word: "A Designer", image: "/images/about/designer.webp", caption: "I love finding inspiration in everyday experiences!" },
    { word: "An Artist", image: "/images/about/artist.webp", caption: "A sticker sheet I made for my caterpillar mascot." },
    { word: "A Writer", image: "/images/about/writer.webp", caption: "Me with my poetry book :D" },
    { word: "Lin-Manuel Miranda", image: "/images/about/lin.webp", alt: "Tray crouching in a wide stance in front of the Eiffel Tower", caption: "France trip!" },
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
