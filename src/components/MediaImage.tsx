"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";

/** Asks the protected-media route for a copy resized to the width the browser needs (see app/media/[...path]/route.ts). */
const loader: ImageLoader = ({ src, width }) => `${src}?w=${width}`;

/** next/image for a protected `/media/...` photo. (A client component, because a loader function can't be passed from the server.) */
export function MediaImage({ alt, ...props }: Omit<ImageProps, "loader">) {
  return <Image {...props} alt={alt} loader={loader} />;
}
