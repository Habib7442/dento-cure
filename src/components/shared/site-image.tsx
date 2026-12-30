"use client";

import Image from "next/image";
import { useState } from "react";
import { sanityLoader, type CmsImage } from "@/lib/cms-image";
import { useStaticMode } from "@/lib/static-mode";
import { cn } from "@/lib/utils";

type SiteImageProps = {
  /** Image from Sanity (with its alt text). If missing, the `fallback` is shown. */
  image: CmsImage | null | undefined;
  /** Overrides the alt text from Sanity (e.g. "" for decorative avatars). */
  alt?: string;
  /** Size/shape of the image box, e.g. "aspect-[4/3] w-full rounded-lg". */
  className?: string;
  /** Extra classes for the <img> itself, e.g. "object-top". A hotspot set in the Studio takes priority. */
  imageClassName?: string;
  /** Tell the browser how wide the image shows, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes?: string;
  /** Ignore the Studio hotspot and position with `imageClassName` instead (for a frame tuned to one photo). */
  ignoreHotspot?: boolean;
  /** Use for the main above-the-fold image. */
  priority?: boolean;
  /** What to show if there is no image (e.g. initials). */
  fallback?: React.ReactNode;
  /** For transparent images (e.g. 3D icons): no soft blue box and no blur placeholder behind them. */
  transparent?: boolean;
};

/**
 * Image that fills its box (next/image), served by the Sanity image CDN:
 * right-sized for each screen, in the best format (AVIF/WebP), cropped as set in the Studio,
 * with a blurred preview while it loads.
 */
export function SiteImage({
  image,
  alt,
  className,
  imageClassName,
  sizes = "100vw",
  ignoreHotspot,
  priority,
  fallback,
  transparent,
}: SiteImageProps) {
  const [failed, setFailed] = useState(false);
  // Screenshot mode (?static=1): load every image right away instead of lazily
  const staticMode = useStaticMode();
  const missing = !image || failed;
  const blur = !transparent && image?.lqip;

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        transparent && !missing ? "bg-transparent" : "bg-softblue",
        transparent && missing && "rounded-2xl",
        className,
      )}
    >
      {missing ? (
        fallback ? <div className="absolute inset-0 flex items-center justify-center">{fallback}</div> : null
      ) : (
        <Image
          loader={sanityLoader}
          src={image.src}
          alt={alt ?? image.alt}
          fill
          sizes={sizes}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority || staticMode ? "eager" : undefined}
          placeholder={blur ? "blur" : "empty"}
          blurDataURL={blur || undefined}
          className={cn("object-cover", imageClassName)}
          style={image.objectPosition && !ignoreHotspot ? { objectPosition: image.objectPosition } : undefined}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
