import { SiteProvider } from "@/components/providers/site-content";
import {
  About,
  BeforeAfter,
  Booking,
  Doctors,
  Gallery,
  FAQ,
  Footer,
  Hero,
  Navbar,
  Process,
  Services,
  Testimonials,
  TrustBar,
} from "@/components/sections";
import { getSiteContent } from "@/lib/sanity/content";
import { jsonLdScript, structuredData } from "@/lib/seo";
import type { Metadata } from "next";

// Title, description and share image come from the layout; the home page is the canonical "/"
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  // Content comes from Sanity (cached; refreshed by the /api/revalidate webhook).
  // A section whose content is missing renders nothing; without clinic settings there is no page content.
  const site = await getSiteContent();
  if (!site) {
    console.error("[sanity] Clinic settings could not be loaded, so the home page is empty.");
    return null;
  }

  return (
    <SiteProvider value={site}>
      {/* Structured data for Google: clinic, doctor, FAQ (rendered on the server, built from Sanity) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(structuredData(site))} />
      <Navbar />
      <main>
        <Hero />
        <TrustBar site={site} />
        <About />
        <Services />
        <BeforeAfter />
        <Doctors />
        <Gallery />
        <Process />
        <Testimonials />
        <FAQ />
        <Booking />
      </main>
      <Footer site={site} />
    </SiteProvider>
  );
}
