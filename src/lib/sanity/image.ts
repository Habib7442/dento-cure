import "server-only";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageCrop, SanityImageHotspot } from "./types";
import { sanityProject } from "../../../sanity/env";
import type { CmsImage } from "@/lib/cms-image";

const builder = createImageUrlBuilder(sanityProject());

type ImageSource = {
  alt?: string | null;
  crop?: SanityImageCrop | null;
  hotspot?: SanityImageHotspot | null;
  asset?: {
    _id: string;
    url: string;
    metadata?: { lqip?: string | null; dimensions?: { width: number; height: number } | null } | null;
  } | null;
} | null | undefined;

/** Image URL builder (respects the crop chosen in the Studio). */
export function urlFor(source: NonNullable<ImageSource> & { asset: NonNullable<NonNullable<ImageSource>["asset"]> }) {
  return builder.image({ asset: { _ref: source.asset._id }, crop: source.crop ?? undefined, hotspot: source.hotspot ?? undefined });
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Turns a Sanity image into what <SiteImage> needs: a cropped base URL (the browser adds the width
 * and auto format), its size, the blur placeholder and, if a hotspot was set in the Studio,
 * the object-position that keeps that spot in view.
 */
export function toCmsImage(source: ImageSource, fallbackAlt = ""): CmsImage | null {
  if (!source?.asset) return null;
  const dims = source.asset.metadata?.dimensions;
  const crop = { top: 0, bottom: 0, left: 0, right: 0, ...source.crop };
  const cropW = 1 - crop.left - crop.right;
  const cropH = 1 - crop.top - crop.bottom;
  let objectPosition: string | undefined;
  if (source.hotspot && cropW > 0 && cropH > 0) {
    const x = clamp(((source.hotspot.x ?? 0.5) - crop.left) / cropW);
    const y = clamp(((source.hotspot.y ?? 0.5) - crop.top) / cropH);
    objectPosition = `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
  }
  return {
    src: urlFor({ ...source, asset: source.asset }).url(),
    width: dims ? Math.round(dims.width * cropW) : 1200,
    height: dims ? Math.round(dims.height * cropH) : 800,
    lqip: source.asset.metadata?.lqip ?? undefined,
    alt: source.alt?.trim() || fallbackAlt,
    objectPosition,
  };
}
