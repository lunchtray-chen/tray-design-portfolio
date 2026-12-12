import dome from "../../assets/footer-dome.svg?raw";

/**
 * Footer = the top of the caterpillar's head: a Tangerine dome (with two small brown antennae behind it)
 * on Paper, slogan curved along the top, white links with coral "blush mark" slashes, and the big Cocoa
 * email pill. The footer is a fixed 580px tall + 48px top padding and crops the bottom of the dome.
 * Identical on every page.
 */
export function Footer({ email = "you@domain.com", links = [["github", "#"], ["artstation", "#"], ["resume", "#"], ["linkedin", "#"]], madeWith = "Made with React and the power of friendship ✨" }:
  { email?: string; links?: [string, string][]; madeWith?: string }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__dome">
        <div className="site-footer__art" dangerouslySetInnerHTML={{ __html: dome }} />
        <div className="site-footer__cta">
          <nav aria-label="Elsewhere" className="site-footer__links">
            {links.map(([label, href], i) => (
              <span key={label} style={{ display: "contents" }}>
                {i > 0 && <span aria-hidden="true" className="site-footer__slash">/</span>}
                <a href={href}>{label}</a>
              </span>
            ))}
          </nav>
          <a href={`mailto:${email}`} className="email-pill">{email} ↗</a>
        </div>
      </div>
      <div className="site-footer__made"><span className="t-label" style={{ color: "var(--ink)", textTransform: "none" }}>{madeWith}</span></div>
    </footer>
  );
}
