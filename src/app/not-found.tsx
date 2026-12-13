import Link from "next/link";
import { Header } from "@/components/Header";
import { pileItems } from "@/components/pile/ShapePile";

/** 404: a lone caterpillar, a little lost (DESIGN.md §10). */
export default function NotFound() {
  const cat = pileItems.find((i) => i.name === "caterpillar")!;
  return (
    <>
      <div className="container">
        <Header active="works" />
      </div>
      <main id="main" className="container not-found">
        <div aria-hidden="true" className="not-found__cat">
          <svg viewBox={cat.viewBox} style={{ transform: "scaleX(-1)" }} dangerouslySetInnerHTML={{ __html: cat.svg }} />
        </div>
        <p className="t-label">404</p>
        <h1 className="t-display-96">Wrong leaf.</h1>
        <p className="t-lead not-found__lead">This page has crawled off somewhere. Let’s get you back to the good stuff.</p>
        <Link href="/#work" className="text-link">← Back to works</Link>
      </main>
    </>
  );
}
