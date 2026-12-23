import type { Metadata } from "next";
import type { ComponentProps, ComponentType } from "react";
import { notFound } from "next/navigation";
import { getNextProject, getProject, getProjects } from "@/lib/content";
import { accentVars } from "@/lib/accent";
import { CaseStudyLightbox } from "@/components/case-study/CaseStudyLightbox";
import protectedSlugs from "@/generated/protected.json";
import { CaseStudyHero } from "@/components/case-study/CaseStudyHero";
import { CaseStudyProvider } from "@/components/case-study/CaseStudyContext";
import { PartBoot } from "@/components/case-study/PartBoot";
import { CaseStudyNav } from "@/components/case-study/CaseStudyNav";
import { NextProjectCard } from "@/components/case-study/NextProjectCard";
import { ImageSlot } from "@/components/ImageSlot";
import { Callout, Impact } from "@/components/mdx/blocks";

/**
 * Every part of a case study depends on which one it is (accent, hero, body), so there's no shared shell worth
 * showing first: let navigations wait for the (prerendered) page instead of flashing a skeleton. Entering one
 * from a card plays the bloom wipe (BloomLink), which stays up until the page is ready, covering the wait.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.protected ? undefined : p.oneLiner,
    robots: p.protected ? { index: false, follow: false } : undefined,
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  if (project.protected && !(protectedSlugs as string[]).includes(slug)) {
    // Never ship a protected page ungated: the proxy's manifest is stale.
    throw new Error(`"${slug}" is protected but missing from src/generated/protected.json — run \`npm run content:manifest\`.`);
  }
  const { default: Body } = (await import(`@content/work/${slug}.mdx`)) as { default: ComponentType<{ components?: Record<string, ComponentType<never>> }> };
  const next = await getNextProject(project);

  return (
    <div id="top" className="case-study" style={accentVars(project.accent)}>
      <CaseStudyLightbox />
      {project.parts.length > 1 && <PartBoot ids={project.parts.map((p) => p.id)} />}
      <CaseStudyHero project={project} />
      {/* Everything under the hero, as one sheet: entering from a card it slides up into place (BloomLink). */}
      <div className="cs-sheet">
        <div className="container">
          <div className="cs-cover">
            <ImageSlot src={project.cover} alt={project.coverAlt} label="Hero mockup" priority sizes="(max-width: 1280px) 100vw, 1184px" />
          </div>
        </div>
        <main id="main" className="container">
          <CaseStudyProvider parts={project.parts} toc={project.toc}>
            <div className="cs-body">
              <CaseStudyNav title={project.title} />
              <article className="cs-article">
                {/* Blocks on the accent get the accent, to pick shapes that show up on it. */}
                <Body components={{
                  Callout: (p: ComponentProps<typeof Callout>) => <Callout {...p} accent={project.accent} />,
                  Impact: (p: ComponentProps<typeof Impact>) => <Impact {...p} accent={project.accent} />,
                }} />
              </article>
            </div>
          </CaseStudyProvider>
        </main>
        {next && <NextProjectCard current={project} next={next} />}
      </div>
      <a href="#top" aria-label="Back to top" className="back-to-top">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5" /><path d="M5 12l7-7 7 7" />
        </svg>
      </a>
    </div>
  );
}
