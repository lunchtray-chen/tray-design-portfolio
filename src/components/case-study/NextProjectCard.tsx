import { BloomLink } from "../BloomLink";
import { ImageSlot } from "../ImageSlot";
import { accentVars, nextCardAccent } from "@/lib/accent";
import { publicCover, type Project } from "@/lib/content";
import { Arrowed } from "../Arrowed";

/** Full-width card under the article, in a different accent so it reads as a different project. */
export function NextProjectCard({ current, next }: { current: Project; next: Project }) {
  const accent = nextCardAccent(current.accent, next.accent);
  return (
    <div className="container">
      <div className="next-card-wrap">
        {/* The card is in a contrasting accent; the wipe is in the next study's own accent, to match its hero. */}
        <BloomLink href={`/work/${next.slug}`} accent={next.accent} className="next-card" style={accentVars(accent)}>
          <div className="next-card__text">
            <span className="t-label">Next project</span>
            <span className="t-display-44">{next.title}</span>
            <span className="next-card__line">{next.oneLiner}</span>
            <span className="next-card__cta"><Arrowed>Read the next one</Arrowed></span>
          </div>
          <div className="next-card__media">
            <ImageSlot src={publicCover(next)} alt={next.coverAlt} aspect="16 / 10" tone="on-accent"
              label="Next project cover" sizes="(max-width: 900px) 100vw, 560px" />
          </div>
        </BloomLink>
      </div>
    </div>
  );
}
