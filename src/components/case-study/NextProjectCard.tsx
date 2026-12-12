import Link from "next/link";
import { ImageSlot } from "../ImageSlot";
import { accentVars, nextCardAccent } from "@/lib/accent";
import { publicCover, type Project } from "@/lib/content";

/** Full-width card under the article, in a different accent so it reads as a different project. */
export function NextProjectCard({ current, next }: { current: Project; next: Project }) {
  const accent = nextCardAccent(current.accent, next.accent);
  return (
    <div className="container">
      <div className="next-card-wrap">
        <Link href={`/work/${next.slug}`} className="next-card" style={accentVars(accent)}>
          <div className="next-card__text">
            <span className="t-label">Next project</span>
            <span className="t-display-44">{next.title}</span>
            <span className="next-card__line">{next.oneLiner} →</span>
          </div>
          <div className="next-card__media">
            <ImageSlot src={publicCover(next)} alt={next.coverAlt} aspect="16 / 10" tone="on-accent"
              label="Next project cover" sizes="(max-width: 900px) 100vw, 560px" />
          </div>
        </Link>
      </div>
    </div>
  );
}
