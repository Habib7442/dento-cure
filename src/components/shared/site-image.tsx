"use client";

import Image from "next/image";
import { useState } from "react";
import { useStaticMode } from "@/lib/static-mode";
import { cn } from "@/lib/utils";

type SiteImageProps = {
  src: string;
  alt: string;
  /** Size/shape of the image box, e.g. "aspect-[4/3] w-full rounded-lg". */
  className?: string;
  /** Extra classes for the <img> itself, e.g. "object-top". */
  imageClassName?: string;
  /** Tell the browser how wide the image shows, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes?: string;
  /** Use for the main above-the-fold image. */
  priority?: boolean;
  /** What to show if the file is missing (e.g. initials). Defaults to the file name. */
  fallback?: React.ReactNode;
  /** For transparent images (e.g. 3D icons): no soft blue box behind them unless the file is missing. */
  transparent?: boolean;
};

/**
 * Image that fills its box (next/image).
 * If the file is not in /public/images yet, a soft blue placeholder
 * (with the file name, or `fallback`) is shown instead, so nothing looks broken.
 */
export function SiteImage({ src, alt, className, imageClassName, sizes = "100vw", priority, fallback, transparent }: SiteImageProps) {
  const [missing, setMissing] = useState(false);
  // Screenshot mode (?static=1): load every image right away instead of lazily
  const staticMode = useStaticMode();
  const fileName = src.split("/").pop();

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
        <div className="absolute inset-0 flex items-center justify-center">
          {fallback ?? (
            <span className="rounded-full bg-white/60 px-3 py-1 font-mono text-[11px] text-midnight/70">
              {fileName}
            </span>
          )}
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          loading={priority || staticMode ? "eager" : undefined}
          className={cn("object-cover", imageClassName)}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
