import { ImageResponse } from "next/og";
import { site } from "@content/site";

export const alt = `${site.name} - product design portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card: the Tangerine caterpillar dome on Paper with the name (DESIGN.md §10). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", background: "#FAF7F2", position: "relative" }}>
        <div style={{ marginTop: 96, fontSize: 112, fontWeight: 600, letterSpacing: -4, color: "#1A1A1A", display: "flex" }}>{site.heroName}</div>
        <div style={{ marginTop: 12, fontSize: 32, color: "#5B5954", display: "flex" }}>Product design · Illustration · UI/UX</div>
        <svg width="1200" height="320" viewBox="0 0 1200 320" style={{ position: "absolute", bottom: 0, left: 0 }}>
          <ellipse cx="490" cy="70" rx="90" ry="20" transform="rotate(60 490 70)" fill="#4A2418" />
          <ellipse cx="710" cy="70" rx="90" ry="20" transform="rotate(-60 710 70)" fill="#4A2418" />
          <ellipse cx="600" cy="560" rx="760" ry="470" fill="#EF5B23" />
        </svg>
      </div>
    ),
    size,
  );
}
