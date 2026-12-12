import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { site } from "@content/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = (await getProjects()).filter((p) => !p.protected && !p.draft);
  return [
    { url: site.url, priority: 1 },
    { url: `${site.url}/artworks` },
    { url: `${site.url}/about` },
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}` })),
  ];
}
