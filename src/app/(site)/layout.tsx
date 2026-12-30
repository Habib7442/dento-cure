import type { Metadata, Viewport } from "next";
import { QuickActions } from "@/components/shared/quick-actions";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { getSiteContent } from "@/lib/sanity/content";
import { ogImageUrl } from "@/lib/seo";
import { fontVariables } from "../fonts";
import "../globals.css";

/* ---------- SEO (all values come from Sanity: "SEO and sharing" + "Clinic settings") ---------- */
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteContent();
  if (!site) return { title: "Dental clinic" };
  const title = site.seo?.title ?? site.fullName;
  const description = site.seo?.description ?? "";
  const image = { url: ogImageUrl(site), width: 1200, height: 630, alt: site.seo?.ogImage?.alt || title };

  // Search Console / Bing Webmaster ownership tags (only when the env variables are set)
  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description,
    applicationName: site.name,
    // Each page sets its own canonical (alternates.canonical)
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description,
      locale: site.ui.seo.locale,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    verification: google || bing ? { google: google || undefined, other: bing ? { "msvalidate.01": bing } : undefined } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#0A1B3D",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const site = await getSiteContent();

  return (
    // suppressHydrationWarning: browser extensions often add attributes to <html>/<body>
    // before React loads. This only ignores attribute differences on these two tags.
    <html
      lang="en-IN"
      className={fontVariables}
      suppressHydrationWarning
    >
      <body className="min-h-screen" suppressHydrationWarning>
        <SmoothScroll>
          {children}
          {site && <QuickActions href={site.contact.whatsappLink} label={site.quickActions.whatsappLabel} />}
        </SmoothScroll>
      </body>
    </html>
  );
}
