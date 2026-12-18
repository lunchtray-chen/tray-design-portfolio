import { site, isExternal } from "@content/site";
import { EmailPill } from "./EmailPill";

const ext = (href: string) => (isExternal(href) || href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {});

/**
 * Footer = the top of the caterpillar's head: Tangerine dome + two Cocoa antennae, slogan curved along the top,
 * white links with Coral "blush" slashes, Cocoa email pill (click to copy). On mobile the slogan moves above the head as a
 * black heading and the dome is cropped narrower (DESIGN.md §9).
 */
export function Footer() {
  return (
    <footer className="site-footer">
      <h2 className="site-footer__slogan t-display-44">{site.slogan}</h2>
      <div className="site-footer__dome">
        {/* Desktop art: full dome with the curved slogan */}
        <svg className="site-footer__art site-footer__art--wide" viewBox="0 -90 1280 650" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><path id="footer-arc" d="M120,264 A760,530 0 0,1 1160,264" /></defs>
          <Dome />
          <text fill="var(--paper)" style={{ fontFamily: "var(--font-display)", fontWeight: 500, fontSize: 54, letterSpacing: "-0.5px" }}>
            <textPath href="#footer-arc" startOffset="50%" textAnchor="middle">{site.slogan}</textPath>
          </text>
        </svg>
        {/* Mobile art: a narrower crop showing the whole dome and both antennae */}
        <svg className="site-footer__art site-footer__art--narrow" viewBox="340 -90 600 650" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Dome />
        </svg>
        <div className="site-footer__cta">
          <nav aria-label="Elsewhere" className="site-footer__links">
            {site.links.map((l, i) => (
              <span key={l.id} className="site-footer__link-wrap">
                {i > 0 && <span aria-hidden="true" className="site-footer__slash">/</span>}
                <a href={l.href} {...ext(l.href)}>{l.id}</a>
              </span>
            ))}
          </nav>
          <EmailPill email={site.email} />
        </div>
      </div>
      <p className="site-footer__made">{site.madeWith}</p>
    </footer>
  );
}

function Dome() {
  return (
    <>
      <ellipse cx="520" cy="30" rx="110" ry="24" transform="rotate(60 520 30)" fill="var(--cocoa)" />
      <ellipse cx="760" cy="30" rx="110" ry="24" transform="rotate(-60 760 30)" fill="var(--cocoa)" />
      <ellipse cx="640" cy="650" rx="820" ry="590" fill="var(--tangerine)" />
    </>
  );
}
