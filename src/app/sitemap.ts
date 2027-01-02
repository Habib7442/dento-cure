import type { MetadataRoute } from "next";
import { getClinicAndSeo, getLastUpdated } from "@/lib/sanity/content";

const FALLBACK_URL = "https://dent-0-care.com";

/**
 * /sitemap.xml: the real pages only, with absolute URLs (no /studio, /api or ?query links).
 * lastModified is the newest published change in Sanity, so it updates with the content.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ seo }, updated] = await Promise.all([getClinicAndSeo(), getLastUpdated()]);
  const base = (seo?.url ?? FALLBACK_URL).replace(/\/+$/, "");
  const lastModified = updated ?? undefined;

  return [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/gallery`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
