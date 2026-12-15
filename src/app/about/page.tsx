import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { AboutIntro } from "@/components/about/AboutIntro";
import { ImageSlot } from "@/components/ImageSlot";
import { about } from "@content/about";
import { site, isExternal } from "@content/site";

export const metadata: Metadata = {
  title: "About",
  description: about.lead,
};

export default function AboutPage() {
  return (
    <>
      <div className="container">
        <Header active="about" />
      </div>
      <main id="main" className="container">
        <AboutIntro keywords={about.keywords}>
          <h1 className="t-display-96">{about.title}</h1>
          <p className="t-lead">{about.lead}</p>
          {about.paragraphs.map((p, i) => <p key={i} className="t-body">{p}</p>)}
        </AboutIntro>

        <section aria-labelledby="experience" className="experience">
          <div className="experience__head"><h2 id="experience" className="t-display-44">Experience</h2></div>
          <div className="experience__table">
            <table className="xp">
              <tbody>
                {about.experience.map((row, i) => (
                  <tr key={i}>
                    <td className="xp__year">{row.year}</td>
                    <th scope="row" className="xp__org">{row.org}</th>
                    <td className="xp__role">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="find-me" className="find-me-wrap">
          <div className="find-me">
            <h2 id="find-me" className="t-display-44">Find me on:</h2>
            <nav aria-label="Elsewhere" className="find-me__links">
              {site.links.map((l) => (
                <a key={l.id} href={l.href} className="find-me__pill"
                  {...(isExternal(l.href) || l.href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {l.label} ↗
                </a>
              ))}
            </nav>
            <div className="find-me__art">
              <ImageSlot src={about.findMeImage} alt="" aspect="1" tone="on-accent" label="Illustration" sizes="220px" />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
