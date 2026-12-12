import { z } from "zod";

export const ACCENTS = ["tangerine", "golden", "teal", "coral", "sky", "avocado"] as const;
export const accentSchema = z.enum(ACCENTS);

/** Frontmatter for content/work/*.mdx. Build fails with a readable message if a file doesn't match. */
export const projectSchema = z.object({
  title: z.string(),
  /** Shown after the slash: "Name / Type Year" (e.g. "Shipped", "Concept"). */
  type: z.string(),
  year: z.union([z.string(), z.number()]).transform(String),
  accent: accentSchema,
  oneLiner: z.string(),
  /** Hero sentence on the case study. Falls back to oneLiner. */
  summary: z.string().optional(),
  role: z.string(),
  timeline: z.string(),
  team: z.string(),
  /** Image path (under /public, or /media/... for protected projects). Omit to show a placeholder slot. */
  cover: z.string().optional(),
  coverAlt: z.string().default(""),
  order: z.number().default(99),
  featured: z.boolean().default(false),
  protected: z.boolean().default(false),
  /** Hide from the homepage grid without deleting. */
  draft: z.boolean().default(false),
  template: z.enum(["standard", "tabbed"]).default("standard"),
  /** Slug of the project shown in the next-project card. Defaults to the next one in order. */
  next: z.string().optional(),
});

export type ProjectFrontmatter = z.infer<typeof projectSchema>;
export type Accent = z.infer<typeof accentSchema>;
