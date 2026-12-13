import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Google_Sans_Code } from "next/font/google";
import { ShapeSprite } from "@/components/Shape";
import { Footer } from "@/components/Footer";
import { site } from "@content/site";
import "@/styles/tokens.css";
import "./globals.css";
import "@/styles/home.css";
import "@/styles/case-study.css";
import "@/styles/artworks.css";
import "@/styles/about.css";
import "@/styles/misc.css";

const display = Funnel_Display({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-funnel-display", display: "swap" });
const sans = Funnel_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-funnel-sans", display: "swap" });
const mono = Google_Sans_Code({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-google-sans-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Works`, template: `${site.name} — %s` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name },
};

export const viewport: Viewport = { themeColor: "#FAF7F2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: Next turns the CSS smooth scrolling off while it changes page, so the jump to the
    // top of a new page is instant instead of a visible scroll.
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <ShapeSprite />
        <div className="page">
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
