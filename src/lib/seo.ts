import "server-only";
import { sanityLoader } from "@/lib/cms-image";
import { hoursSchema } from "@/lib/hours";
import type { SiteContent } from "@/lib/sanity/content";

/**
 * Search engine helpers: the share image URL and the structured data (JSON-LD) for Google.
 * Everything is built from Sanity content, so it updates with the site.
 */

const FALLBACK_OG_IMAGE = "/og-image.jpg";

/** Absolute URL on the live site, e.g. abs(site, "/icon-512.png"). */
export const abs = (site: Pick<SiteContent, "url">, path: string) => new URL(path, `${site.url}/`).toString();

/** Share image: the one from "SEO and sharing" (cropped to 1200×630, JPEG), else public/og-image.jpg. */
export function ogImageUrl(site: Pick<SiteContent, "seo" | "url">) {
  const image = site.seo?.ogImage;
  if (!image) return abs(site, FALLBACK_OG_IMAGE);
  const url = new URL(sanityLoader({ src: image.src, width: 1200, quality: 85 }));
  url.searchParams.set("h", "630");
  url.searchParams.set("fit", "crop");
  url.searchParams.delete("auto"); // social sites expect a JPEG, not WebP/AVIF
  url.searchParams.set("fm", "jpg");
  return url.toString();
}

/** A Sanity image URL at a fixed width, as a plain JPEG (for Google). */
function photoUrl(src: string | undefined, width: number) {
  if (!src) return undefined;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("fm", "jpg");
  url.searchParams.set("q", "85");
  return url.toString();
}

/**
 * Removes empty values (undefined, null, "", [] and {}) everywhere, so the JSON-LD
 * never contains blank fields when something isn't filled in yet in the Studio.
 */
export function clean<T>(value: T): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") return (value.trim() ? value.trim() : undefined) as T | undefined;
  if (Array.isArray(value)) {
    const items = value.map(clean).filter((v) => v !== undefined);
    return (items.length ? items : undefined) as T | undefined;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value)
      .map(([k, v]) => [k, clean(v)] as const)
      .filter(([, v]) => v !== undefined);
    // An object with only its @type (or nothing) carries no information.
    // A bare { "@id": … } is kept: it's a link to another entry in the @graph.
    if (!entries.length || entries.every(([k]) => k === "@type")) return undefined;
    return Object.fromEntries(entries) as T;
  }
  return value;
}

const unique = (items: (string | undefined)[]) => [...new Set(items.filter((v): v is string => Boolean(v)))];

/**
 * One JSON-LD @graph for the home page: WebSite, the clinic (Dentist), its doctor (Physician)
 * and the FAQ. The entries point to each other by @id.
 *
 * No aggregateRating or Review markup on purpose: Google doesn't allow a business to mark up
 * reviews about itself, and the reviews live on Google. The rating is still shown on the page.
 */
export function structuredData(site: SiteContent) {
  const ids = {
    website: `${site.url}/#website`,
    clinic: `${site.url}/#clinic`,
    doctor: `${site.url}/#doctor`,
    faq: `${site.url}/#faq`,
  };
  const { contact, doctor } = site;
  const clinicPhoto = site.about?.images[0]?.src;

  const website = {
    "@type": "WebSite",
    "@id": ids.website,
    name: site.name,
    url: `${site.url}/`,
    inLanguage: site.ui.seo.language,
    publisher: { "@id": ids.clinic },
  };

  const clinic = {
    // Dentist for Google; MedicalClinic too, because schema.org only allows availableService there
    "@type": ["Dentist", "MedicalClinic"],
    "@id": ids.clinic,
    name: site.fullName,
    alternateName: unique([site.name, ...site.alternateNames]),
    description: site.seo?.description,
    url: `${site.url}/`,
    logo: {
      "@type": "ImageObject",
      url: abs(site, "/icon-512.png"),
      width: 512,
      height: 512,
    },
    image: unique([ogImageUrl(site), photoUrl(clinicPhoto, 1200)]),
    telephone: contact.phoneE164,
    email: contact.email,
    priceRange: site.ui.seo.priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: [contact.address.street, contact.address.area].filter(Boolean).join(", "),
      addressLocality: contact.address.city,
      addressRegion: contact.address.state,
      postalCode: contact.address.postalCode,
      addressCountry: contact.address.country,
    },
    geo: contact.geo ? { "@type": "GeoCoordinates", ...contact.geo } : undefined,
    openingHoursSpecification: hoursSchema(site.openingHours).map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    hasMap: contact.mapsLink,
    sameAs: unique([
      contact.mapsLink,
      ...site.listings,
      ...site.social.map((s) => s.href).filter((href) => href !== site.doctorInstagram),
    ]),
    medicalSpecialty: "Dentistry",
    availableService: (site.services?.items ?? []).map((s) => ({
      "@type": "MedicalProcedure",
      name: s.title,
      description: s.description,
    })),
    employee: doctor ? { "@id": ids.doctor } : undefined,
    founder: doctor ? { "@id": ids.doctor } : undefined,
  };

  // Person (for jobTitle, worksFor…) and Physician (for medicalSpecialty): schema.org's Physician alone is a business
  const physician = doctor && {
    "@type": ["Person", "Physician"],
    "@id": ids.doctor,
    name: doctor.name,
    image: photoUrl(doctor.photo?.src, 800),
    jobTitle: doctor.title,
    // Only when filled in the Studio
    honorificSuffix: doctor.qualifications.join(", "),
    alumniOf: doctor.college ? { "@type": "CollegeOrUniversity", name: doctor.college } : undefined,
    medicalSpecialty: "Dentistry",
    knowsLanguage: doctor.languages,
    sameAs: site.doctorInstagram ? [site.doctorInstagram] : undefined,
    worksFor: { "@id": ids.clinic },
  };

  // Same questions and answers as shown in the FAQ section
  const faq = site.faq?.items.length
    ? {
        "@type": "FAQPage",
        "@id": ids.faq,
        url: `${site.url}/`,
        mainEntity: site.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : undefined;

  return clean({
    "@context": "https://schema.org",
    "@graph": [website, clinic, physician, faq],
  });
}

/** Safe JSON for a <script type="application/ld+json"> tag. */
export const jsonLdScript = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
