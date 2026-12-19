/**
 * Site-wide copy and links. Replace every [bracketed] placeholder.
 */
export const site = {
  name: "Tray Chen",
  heroName: "Tray Chen!",
  heroIntro: [
    "I'm a Stanford design student assembling truly fun and interactive visual experiences.",
    "Currently looking for product design, illustration, and UI/UX roles. Let's chat!",
  ],
  description: "Tray Chen - product designer and illustrator. Selected work, artworks and more.",
  url: "https://tray-design-portfolio.vercel.app", // ← update once you have a domain
  email: "gtchen2@stanford.edu",
  slogan: "Let’s build something people love using.",
  madeWith: "Made with React and the power of friendship ✨",
  /** Footer uses lowercase labels; About's "Find me on" uses `label`. Resume lives in /public. */
  links: [
    { id: "resume", label: "Resume", href: "/resume.pdf" },
    { id: "linkedin", label: "LinkedIn", href: "#" },
    { id: "artstation", label: "ArtStation", href: "#" },
    { id: "github", label: "GitHub", href: "#" },
  ],
} as const;

export const isExternal = (href: string) => /^https?:\/\//.test(href);
