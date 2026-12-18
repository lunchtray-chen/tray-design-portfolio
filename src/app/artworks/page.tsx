import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ArtworksGallery } from "@/components/artworks/ArtworksGallery";
import { artworks } from "@content/artworks";

const LEAD = "All images shown drawn/created by me.";

export const metadata: Metadata = {
  title: "Artworks",
  description: LEAD,
};

export default function ArtworksPage() {
  return (
    <>
      <div className="container">
        <Header active="artworks" />
      </div>
      <main id="main" className="container">
        <section className="aw-head">
          <h1 className="t-display-96">Artworks</h1>
          <p className="t-lead">{LEAD}</p>
        </section>
        <ArtworksGallery artworks={artworks} />
      </main>
    </>
  );
}
