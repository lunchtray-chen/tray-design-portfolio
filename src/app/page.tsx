import { Header } from "@/components/Header";
import { NameHover } from "@/components/NameHover";
import { HeroPile } from "@/components/pile/HeroPile";
import { ShapePileItems } from "@/components/pile/ShapePile";
import { FeaturedProject, ProjectCard } from "@/components/home/ProjectCards";
import { ArtworksStrip } from "@/components/home/ArtworksStrip";
import { getProjects } from "@/lib/content";
import { site } from "@content/site";

export default async function Home() {
  const projects = (await getProjects()).filter((p) => !p.draft);
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p !== featured);

  return (
    <>
      <div className="container">
        <Header active="works" />
      </div>
      <main id="main" className="container">
        <section className="home-hero">
          <div className="home-hero__text">
            <NameHover name={site.heroName} />
            <p className="t-lead home-hero__intro">
              {site.heroIntro.map((line, i) => (
                <span key={i}>{i > 0 && <><br /><br /></>}{line}</span>
              ))}
            </p>
          </div>
          <HeroPile>
            <ShapePileItems />
          </HeroPile>
        </section>

        <section id="work" className="home-work" aria-labelledby="work-heading">
          <div className="section-head">
            <h2 id="work-heading" className="t-display-44">Selected work</h2>
          </div>
          <div className="home-work__grid">
            {featured && <FeaturedProject project={featured} />}
            {rest.map((p) => <ProjectCard key={p.slug} project={p} />)}
            <ArtworksStrip />
          </div>
        </section>
      </main>
    </>
  );
}
