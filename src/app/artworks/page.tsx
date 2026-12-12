import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ArtworksGallery } from "@/components/artworks/ArtworksGallery";
import { artworks } from "@content/artworks";

export const metadata: Metadata = {
  title: "Artworks",
  description: "Illustrations, posters and the odd 3D render.",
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
        </section>
        <ArtworksGallery artworks={artworks} />
      </main>
    </>
  );
}
