import type { Metadata, Viewport } from "next";
import { Newsreader, Onest, Schibsted_Grotesk } from "next/font/google";
import { QuickActions } from "@/components/shared/quick-actions";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/content/site";
import { hoursSchema } from "@/lib/hours";
import "./globals.css";

/* ---------- Fonts (change here to swap fonts) ---------- */
const heading = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const accent = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic"],
  variable: "--font-accent",
  display: "swap",
});

const body = Onest({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
  display: "swap",
});

/* ---------- SEO (all values come from src/content/site.ts) ---------- */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.seo.title, template: `%s | ${site.name}` },
  description: site.seo.description,
  keywords: [...site.seo.keywords],
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: site.seo.title,
    description: site.seo.description,
    locale: site.seo.locale,
    images: [{ ...site.seo.ogImage, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
    images: [site.seo.ogImage],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A1B3D",
  colorScheme: "light",
};

// The doctor, as a Physician who is also a Person (schema.org allows both types)
const doctorJsonLd = {
  "@type": ["Person", "Physician"],
  name: site.doctor.name,
  jobTitle: site.doctor.title,
  honorificSuffix: site.doctor.qualifications.join(", "),
  image: new URL(site.doctor.photo, site.url).toString(),
  medicalSpecialty: "Dentistry",
  knowsLanguage: site.doctor.languages,
  alumniOf: { "@type": "CollegeOrUniversity", name: site.doctor.college },
  identifier: site.doctor.registrationNumber,
  worksFor: { "@type": "Dentist", name: site.fullName, url: site.url },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: site.fullName,
  alternateName: site.name,
  description: site.description,
  url: site.url,
  image: new URL(site.seo.ogImage.url, site.url).toString(),
  telephone: site.contact.phone,
  email: site.contact.email,
  priceRange: site.priceRange,
  foundingDate: site.established,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.contact.address.street}, ${site.contact.address.area}`,
    addressLocality: site.contact.address.city,
    addressRegion: site.contact.address.state,
    postalCode: site.contact.address.postalCode,
    addressCountry: site.contact.address.country,
  },
  geo: { "@type": "GeoCoordinates", ...site.contact.geo },
  hasMap: site.contact.mapsLink,
  openingHoursSpecification: hoursSchema().map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
  sameAs: site.social.map((s) => s.href).filter(Boolean),
  availableService: site.services.items.map((s) => ({ "@type": "MedicalProcedure", name: s.title })),
  medicalSpecialty: "Dentistry",
  // Google rating summary from site.ts (TODO: confirm with client — must match the real Google reviews)
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: site.testimonials.summary.rating.toFixed(1), // "5.0"
    reviewCount: site.testimonials.summary.count,
    bestRating: 5,
  },
  // The clinic's dentist (founder and treating dental surgeon)
  founder: doctorJsonLd,
  employee: [doctorJsonLd],
};

// FAQ questions from site.ts, so search engines can show them
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: site.faq.items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: browser extensions often add attributes to <html>/<body>
    // before React loads. This only ignores attribute differences on these two tags.
    <html
      lang="en-IN"
      className={`${heading.variable} ${accent.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
        />
        <SmoothScroll>
          {children}
          <QuickActions />
        </SmoothScroll>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
