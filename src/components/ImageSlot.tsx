import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * An image in a fixed aspect-ratio box. With no `src` it renders the labelled placeholder slot from the screens
 * (Surface, or the section accent's tint via `tone`). Protected images (`/media/...`) skip the optimizer because
 * it can't see the unlock cookie.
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
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={eager ? "eager" : undefined}
          unoptimized={src.startsWith("/media/")}
          style={{ objectFit: "cover" }}
        />
      ) : (
        label && <span className="image-slot__label">{label}</span>
      )}
    </div>
  );
}
