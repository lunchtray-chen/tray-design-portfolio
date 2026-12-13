import "server-only";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cacheLife } from "next/cache";
import { projectSchema, type ProjectFrontmatter } from "./schema";

const WORK_DIR = path.join(process.cwd(), "content", "work");

export type TocEntry = { id: string; label: string; part?: string };
export type PartMeta = { id: string; label: string };
export type Project = ProjectFrontmatter & {
  slug: string;
  toc: TocEntry[];
  parts: PartMeta[];
};

const attr = (attrs: string, name: string) =>
  attrs.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|\\{["'\`]([^"'\`]*)["'\`]\\})`))?.slice(1).find((v) => v !== undefined);

/**
 * Build the side-nav entries from the MDX source: every <Section id title toc?>, every <Impact>, grouped by
 * the <Part id label> they sit inside (tabbed case studies only).
 */
function extractStructure(body: string, file: string) {
  const toc: TocEntry[] = [];
  const parts: PartMeta[] = [];
  let part: string | undefined;
  const re = /<(\/?)(Part|Section|Impact)\b([^>]*)>/g;
  for (let m; (m = re.exec(body)); ) {
    const [, closing, tag, attrs] = m;
    if (tag === "Part") {
      if (closing) { part = undefined; continue; }
      const id = attr(attrs, "id"), label = attr(attrs, "label");
      if (!id || !label) throw new Error(`${file}: <Part> needs id and label`);
      parts.push({ id, label });
      part = id;
    } else if (!closing && tag === "Section") {
      const id = attr(attrs, "id");
      const label = attr(attrs, "toc") ?? attr(attrs, "title");
      if (!id || !label) throw new Error(`${file}: <Section> needs id and title (or toc)`);
      toc.push({ id, label, part });
    } else if (!closing && tag === "Impact") {
      toc.push({ id: attr(attrs, "id") ?? "impact", label: attr(attrs, "toc") ?? "Impact", part });
    }
  }
  const ids = toc.map((t) => t.id);
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) throw new Error(`${file}: duplicate section id "${dup}"`);
  return { toc, parts };
}

async function readProject(file: string): Promise<Project> {
  const raw = await fs.readFile(path.join(WORK_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`content/work/${file} has invalid frontmatter:\n${parsed.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  }
  return { ...parsed.data, slug: file.replace(/\.mdx$/, ""), ...extractStructure(content, file) };
}

/**
 * In dev, a fingerprint of the content files (names + last-saved times), passed into the cached loader so it's part
 * of the cache key: save a file and the next request reads it fresh. Next's dev cache otherwise only resets on code
 * changes, and doesn't see edits to content/work/*.mdx. Read synchronously (cheap: five stats) so it isn't treated as
 * request-time data. In production the content is fixed at build, so there's no fingerprint.
 */
function devContentStamp(): string {
  if (process.env.NODE_ENV !== "development") return "";
  return fsSync.readdirSync(WORK_DIR).filter((f) => f.endsWith(".mdx"))
    .map((f) => `${f}:${fsSync.statSync(path.join(WORK_DIR, f)).mtimeMs}`).join("|");
}

/** All projects, sorted by `order`. */
export async function getProjects(): Promise<Project[]> {
  return loadProjects(devContentStamp());
}

async function loadProjects(stamp: string): Promise<Project[]> {
  "use cache";
  cacheLife("max"); // content only changes on deploy
  void stamp; // only here to key the cache (see devContentStamp)
  const files = (await fs.readdir(WORK_DIR)).filter((f) => f.endsWith(".mdx"));
  const projects = await Promise.all(files.map(readProject));
  return projects.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}

/** The project shown in the next-project card. */
export async function getNextProject(current: Project): Promise<Project | undefined> {
  const list = (await getProjects()).filter((p) => !p.draft);
  if (current.next) return list.find((p) => p.slug === current.next);
  const i = list.findIndex((p) => p.slug === current.slug);
  return list.length > 1 ? list[(i + 1) % list.length] : undefined;
}

/** Covers under /media are gated; on public surfaces (home grid, next card) show the placeholder instead. */
export const publicCover = (p: Pick<Project, "cover">) => (p.cover?.startsWith("/media/") ? undefined : p.cover);
