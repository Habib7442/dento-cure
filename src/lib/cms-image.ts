/** An image from Sanity, ready for <SiteImage>. Plain data, safe to pass to client components. */
export type CmsImage = {
  /** Cropped CDN URL without a width (the loader adds width, quality and auto format) */
  src: string;
  width: number;
  height: number;
  /** Tiny blurred preview shown while the image loads */
  lqip?: string;
  alt: string;
  /** From the hotspot set in the Studio, e.g. "50% 30%" */
  objectPosition?: string;
};

/** next/image loader for Sanity images: right-sized and in the best format for the browser. */
export function sanityLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 80));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  return url.toString();
}
