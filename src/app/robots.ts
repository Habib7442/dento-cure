import type { MetadataRoute } from "next";
import { getClinicAndSeo } from "@/lib/sanity/content";

const FALLBACK_URL = "https://dent-0-care.com";

/** /robots.txt: everything may be crawled except the Studio and the API. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getClinicAndSeo();
  const base = (seo?.url ?? FALLBACK_URL).replace(/\/+$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
