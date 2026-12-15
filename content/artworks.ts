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
  /** One line under it in the lightbox: what it was for, the idea and the tools. */
  description: string;
  /** Makes it a big featured card in this colour, with optional text after the slash and a line under the title. */
  featured?: { accent: Accent; details?: string; line?: string };
};

export const MEDIUM_FILTERS: { id: Medium | "all"; label: string }[] = [
  { id: "all", label: "All Works" },
  { id: "illustration", label: "Illustration" },
  { id: "graphic", label: "Graphic design" },
  { id: "3d", label: "3D" },
];

const POSTER = "5100 / 6600"; // 8.5 × 11 in
const arbor = (file: string, title: string, alt: string, description: string): Artwork => ({
  title, year: "2026", medium: "graphic", image: `/images/artworks/${file}.webp`, aspect: POSTER, alt, description,
});

export const artworks: Artwork[] = [
  {
    ...arbor("arbor1", "Trivia Night",
      "Poster for a trivia night: a big green cartoon caterpillar with orange spots wraps around speech bubbles reading “Trivia Night!!” and “Treehouse Specials!!” on cream paper.",
      "Event poster for trivia night and Treehouse specials at The Arbor."),
    featured: { accent: "avocado", details: "The Arbor", line: "One of a series of event posters for The Arbor." },
  },
  arbor("arbor2", "Prosterior Distribution & Nhyira",
    "Concert poster: a photo of a band playing under blue stage lights, with the band names hand-lettered in white neon-style script.",
    "Live music poster for two bands at The Arbor Stage."),
  arbor("arbor7", "Trivia!",
    "Trivia poster on deep teal: bold multicoloured “Trivia!” lettering surrounded by big cartoon flowers, a bee, a caterpillar and a grumpy hamster.",
    "Event poster for trivia night at Arbor Bar."),
  arbor("arbor5", "Jam Nite",
    "Loud red and lime meme-style poster: “Jam Nite” in a starburst, a hanging microphone, music notes and a shiba inu playing a keyboard.",
    "Poster for an open jam night; all experience levels welcome."),
  arbor("arbor9", "Sex Week Trivia",
    "Hot pink and lime poster with glitchy “Sex Week Trivia” lettering and two cartoon mushrooms, one with a little face.",
    "Event poster for Sex Week trivia with drag performances at The Arbor."),
  arbor("arbor6", "DosiRock & Antithesis",
    "Hand-painted red lettering reading “DosiRock” and “Antithesis” on peach, with a red snake forming the ampersand between two green snakes.",
    "Live music poster for two bands on the Arbor Live Stage."),
  arbor("arbor3", "Pizza Trivia",
    "Black poster with elegant script “Trivia!”, a thought bubble listing specials, and a cartoon cat and dog drooling over a pizza.",
    "Event poster for trivia night with pizza and drink specials."),
  arbor("arbor10", "Jam Sesh & Musician Mixer",
    "Pastel poster: a cartoon octopus in a top hat with maracas and a red shrimp playing saxophone, surrounded by colourful squiggles.",
    "Poster for a jam session and musician mixer."),
  arbor("arbor8", "Jam Sesh",
    "Black poster with rainbow scribbled “Jam Sesh” lettering over a neon line drawing of a guitarist.",
    "Poster for a jam session and musician mixer at The Arbor."),
  arbor("arbor4", "Ovulation Station & Manit",
    "Bold typographic poster: overlapping green and pink halftone circles behind big pink, yellow and green lettering.",
    "Live music poster for two bands at the Arbor Stage."),
  {
    title: "Pushing the Ceiling With AI", year: "2026", medium: "graphic", image: "/images/artworks/ai-poster.webp", aspect: POSTER,
    alt: "Pink and yellow collage poster: a giant pink pencil labelled “A.I.” pushes up against the top edge, with an eraser and crumpled paper, and the slogan “Innovate. Don’t make slop.”",
    description: "Poster for Design 121 on using AI in design without settling for uniform, sloppy results.",
  },
  arbor("arbor11", "Open Mic",
    "Light blue poster with hand-lettered “Open Mic” in speech bubbles, lily pads and frogs, one frog catching a fly with its tongue.",
    "Poster for an open mic night at Coho."),
  arbor("arbor12", "Admit Weekend Band Showcase",
    "Dark blue concert photo overlaid with white line art and stacked white type listing the bands: girlband, dive, six of spades.",
    "Poster for the Admit Weekend band showcase at the Arbor stage."),
  arbor("arbor", "Trivia Night",
    "Soft pencil-style poster: an orange cat dangles red yarn to a grey cat batting a ball of yarn below, with “triiva night!!” and treehouse specials in thin type.",
    "Event poster for trivia night and Treehouse specials at The Arbor."),
  {
    title: "[Title]", year: "[YEAR]", medium: "illustration",
    image: "/images/artworks/test.png", aspect: "2242 / 1375",
    alt: "Illustration of a dark-haired, blonde-streaked character with pink eyes and red nails, hand at their chin, against a pale pastel background with sparkles.",
    description: "[What it was for, the idea and the tools.]",
  },
];
