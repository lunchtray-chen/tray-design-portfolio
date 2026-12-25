import Image from "next/image";
import type { CSSProperties } from "react";
import { MediaImage } from "./MediaImage";

/**
 * In development, /public images skip Next's optimizer, which keeps its copies for hours by file name: a file
 * replaced under the same name then shows on the next reload. (Protected images are always fresh in development:
 * see the /media route.)
 */
const DEV = process.env.NODE_ENV === "development";
/** Protected photos are resized by the /media route; GIFs (animation) and SVGs are sent as they are. */
const resizable = (src: string) => src.startsWith("/media/") && /\.(png|jpe?g|webp|avif)$/i.test(src);

/**
 * An image in a fixed aspect-ratio box. With no `src` it renders the labelled placeholder slot from the screens
 * (Surface, or the section accent's tint via `tone`). Protected images (`/media/...`) skip Next's optimizer, which
 * can't see the unlock cookie, and are resized by the /media route instead.
 */
export function ImageSlot({
  src, alt = "", label, aspect = "16 / 9", tone = "surface", sizes = "(max-width: 900px) 100vw, 820px",
  priority, eager, radius = "var(--r-image)", className, style,
}: {
  src?: string; alt?: string; label?: string; aspect?: string;
  tone?: "surface" | "tint" | "on-accent" | "dark" | "none";
  sizes?: string; priority?: boolean; /** Load straight away instead of when scrolled near. */ eager?: boolean; radius?: string; className?: string; style?: CSSProperties;
}) {
  return (
    <div
      className={`image-slot image-slot--${tone}${className ? ` ${className}` : ""}`}
      style={{ aspectRatio: aspect, borderRadius: radius, ...style }}
      data-picture-slot={src ? undefined : ""}
      // For the case-study lightbox (CaseStudyLightbox): the original image and the size this copy was loaded at.
      data-src={src}
      data-sizes={src ? sizes : undefined}
    >
      {src && resizable(src) ? (
        <MediaImage src={src} alt={alt} fill sizes={sizes} priority={priority} loading={eager ? "eager" : undefined} style={{ objectFit: "cover" }} />
      ) : src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={eager ? "eager" : undefined}
          unoptimized={src.startsWith("/media/") || DEV}
          style={{ objectFit: "cover" }}
        />
      ) : (
        label && <span className="image-slot__label">{label}</span>
      )}
    </div>
  );
}
