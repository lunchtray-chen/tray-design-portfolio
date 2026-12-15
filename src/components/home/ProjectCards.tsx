import { BloomLink } from "../BloomLink";
import { ImageSlot } from "../ImageSlot";
import { accentVars } from "@/lib/accent";
import { publicCover, type Project } from "@/lib/content";
import { Arrowed } from "../Arrowed";

/** `Name / Meta` (e.g. "Shipped 2026") — name in Ink, Gray 400 slash, meta in Gray 500 (soft white on accents). */
export function ProjectTitle({ project, as: Tag = "h3", className }: { project: Project; as?: "h2" | "h3" | "span"; className?: string }) {
  return (
    <Tag className={`project-title ${className ?? ""}`}>
      {project.title} <span aria-hidden="true" className="project-title__sep">/</span>{" "}
      <span className="project-title__meta">{project.meta}</span>
    </Tag>
  );
}

function Lock() {
  return (
    <span className="lock-badge">
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      Password protected
    </span>
  );
}

/** Homepage featured project: accent block, text left (44px title, one-liner, "Read case study →"), 16:9 shot right. */
export function FeaturedProject({ project }: { project: Project }) {
  return (
    <BloomLink href={`/work/${project.slug}`} accent={project.accent} className="featured-block" style={accentVars(project.accent)}>
      <div className="featured-block__text">
        <div className="featured-block__head">
          {project.protected && <Lock />}
          <ProjectTitle project={project} className="t-display-44 project-title--on-accent" />
        </div>
        <p className="featured-block__line">{project.oneLiner}</p>
        <span className="featured-block__cta"><Arrowed>Read case study</Arrowed></span>
      </div>
      <div className="featured-block__media">
        <ImageSlot src={publicCover(project)} alt={project.coverAlt} tone="tint" label="Product screenshot" sizes="(max-width: 900px) 100vw, 760px" />
      </div>
    </BloomLink>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <BloomLink href={`/work/${project.slug}`} accent={project.accent} className="project-card">
      <ImageSlot src={publicCover(project)} alt={project.coverAlt} label="Product screenshot" sizes="(max-width: 1000px) 100vw, 580px" />
      <div className="project-card__text">
        {project.protected && <Lock />}
        <ProjectTitle project={project} className="t-display-28" />
        <p className="project-card__line">{project.oneLiner}</p>
      </div>
    </BloomLink>
  );
}
