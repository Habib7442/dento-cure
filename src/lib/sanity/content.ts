import "server-only";
import { fillText, ui } from "@/content/ui";
import { sanityFetch } from "./fetch";
import { toCmsImage } from "./image";
import {
  aboutQuery,
  bookingQuery,
  clinicSettingsQuery,
  doctorQuery,
  faqQuery,
  galleryQuery,
  heroQuery,
  lastUpdatedQuery,
  processQuery,
  resultsQuery,
  seoSettingsQuery,
  servicesQuery,
  statsQuery,
  testimonialsQuery,
} from "./queries";
import type {
  AboutQueryResult,
  BookingQueryResult,
  ClinicSettingsQueryResult,
  DoctorQueryResult,
  FaqQueryResult,
  GalleryQueryResult,
  HeroQueryResult,
  LastUpdatedQueryResult,
  ProcessQueryResult,
  ResultsQueryResult,
  SeoSettingsQueryResult,
  ServicesQueryResult,
  StatsQueryResult,
  TestimonialsQueryResult,
} from "./types";

/**
 * Loads all website content from Sanity (server-side, cached with one tag per document type)
 * and shapes it for the components. A section whose content can't be loaded is `null`,
 * and that section is simply left out of the page.
 */

/** Heading + accent word from the Studio -> "Smile without | the *fear*" (the format the components render). */
export function headingMarkup(heading: string | null | undefined, accentWord?: string | null) {
  if (!heading) return "";
  let text = heading
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join(" | ");
  const word = accentWord?.trim();
  if (word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Keep punctuation right after the word in the accent too ("*calm,*"), as before
    // Whole words only ("smile" must not match inside "smiles"); \\p{L}\\p{N} so it works beyond ASCII
    text = text.replace(new RegExp(`(?<![\\p{L}\\p{N}])(${escaped}[,.!?;:]*)(?![\\p{L}\\p{N}])`, "iu"), "*$1*");
  }
  return text;
}

const digits = (phone: string) => phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
const prettyPhone = (phone: string) => {
  const d = digits(phone);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
};
/** "https://www.instagram.com/majumdersdentocare" -> "@majumdersdentocare on Instagram" */
function instagramLabel(url: string | null | undefined, fallback: string) {
  const handle = url?.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  return handle ? `@${handle} on Instagram` : `${fallback} on Instagram`;
}

const TINTS: Record<string, string> = { softblue: "#BFD3FF", lime: "#E4F7A8", white: "#FFFFFF" };

async function loadAll() {
  const [clinic, seo, hero, stats, about, doctor, process, services, results, testimonials, faq, booking, gallery] = await Promise.all([
    // required: a failed request throws (Next keeps the last good page) instead of rendering an empty one
    sanityFetch<ClinicSettingsQueryResult>({ query: clinicSettingsQuery, tags: ["clinicSettings"], required: true }),
    sanityFetch<SeoSettingsQueryResult>({ query: seoSettingsQuery, tags: ["seoSettings"] }),
    sanityFetch<HeroQueryResult>({ query: heroQuery, tags: ["hero"] }),
    sanityFetch<StatsQueryResult>({ query: statsQuery, tags: ["stats"] }),
    sanityFetch<AboutQueryResult>({ query: aboutQuery, tags: ["about"] }),
    sanityFetch<DoctorQueryResult>({ query: doctorQuery, tags: ["doctor"] }),
    sanityFetch<ProcessQueryResult>({ query: processQuery, tags: ["process"] }),
    sanityFetch<ServicesQueryResult>({ query: servicesQuery, tags: ["service", "servicesSection"] }),
    sanityFetch<ResultsQueryResult>({ query: resultsQuery, tags: ["beforeAfterCase", "resultsSection"] }),
    sanityFetch<TestimonialsQueryResult>({ query: testimonialsQuery, tags: ["testimonial", "testimonialsSection"] }),
    sanityFetch<FaqQueryResult>({ query: faqQuery, tags: ["faq", "faqSection"] }),
    sanityFetch<BookingQueryResult>({ query: bookingQuery, tags: ["bookingSection"] }),
    sanityFetch<GalleryQueryResult>({ query: galleryQuery, tags: ["galleryPhoto", "gallerySection"] }),
  ]);
  return { clinic, seo, hero, stats, about, doctor, process, services, results, testimonials, faq, booking, gallery };
}

/** Every content type; a change to any of them refreshes the sitemap date. */
const ALL_TYPES = [
  "clinicSettings", "seoSettings", "hero", "stats", "about", "doctor", "process",
  "service", "servicesSection", "beforeAfterCase", "resultsSection", "testimonial",
  "testimonialsSection", "faq", "faqSection", "bookingSection", "galleryPhoto", "gallerySection",
];

/** When published content last changed (for the sitemap), or null if Sanity can't be reached. */
export async function getLastUpdated() {
  const value = await sanityFetch<LastUpdatedQueryResult>({ query: lastUpdatedQuery, tags: ALL_TYPES });
  return value ? new Date(value) : null;
}

/** Clinic settings + SEO only (for metadata, privacy and terms pages). */
export async function getClinicAndSeo() {
  const [clinic, seo] = await Promise.all([
    sanityFetch<ClinicSettingsQueryResult>({ query: clinicSettingsQuery, tags: ["clinicSettings"] }),
    sanityFetch<SeoSettingsQueryResult>({ query: seoSettingsQuery, tags: ["seoSettings"] }),
  ]);
  return {
    clinic: clinic ? shapeClinic(clinic, seo) : null,
    seo: seo ? { title: seo.title, description: seo.description, url: seo.siteUrl, ogImage: toCmsImage(seo.ogImage, seo.title) } : null,
  };
}

function shapeClinic(c: NonNullable<ClinicSettingsQueryResult>, seo: SeoSettingsQueryResult) {
  const whatsappNumber = `91${digits(c.whatsapp)}`;
  const address = c.address ?? { street: "", area: null, city: c.city, district: null, state: "", postalCode: "" };
  const vars = { name: c.name, city: c.city };
  return {
    name: c.name,
    shortName: c.name,
    fullName: c.fullName,
    city: c.city,
    // The live address without a trailing slash, e.g. "https://dent-0-care.com"
    url: (seo?.siteUrl ?? "https://dent-0-care.com").replace(/\/+$/, ""),
    alternateNames: c.alternateNames ?? [],
    contact: {
      phone: prettyPhone(c.phone),
      phoneLink: `tel:+91${digits(c.phone)}`,
      /** "+919365210128" (international format, for Google) */
      phoneE164: `+91${digits(c.phone)}`,
      whatsapp: prettyPhone(c.whatsapp),
      whatsappNumber,
      whatsappLink: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(fillText(ui.quickActions.whatsappMessage, vars))}`,
      email: c.email ?? "",
      address: {
        street: address.street,
        area: address.area ?? "",
        city: address.city,
        district: address.district ?? "",
        state: address.state,
        postalCode: address.postalCode,
        country: "IN",
      },
      mapsLink: c.mapsLink,
      mapsEmbed: c.mapsEmbed ?? "",
      geo:
        typeof c.geo?.latitude === "number" && typeof c.geo?.longitude === "number"
          ? { latitude: c.geo.latitude, longitude: c.geo.longitude }
          : null,
    },
    openingHours: {
      ...ui.openingHours,
      days: (c.openingHours ?? []).map((d) =>
        d.closed || !d.open || !d.close
          ? { day: d.day, closed: true as const }
          : { day: d.day, open: d.open, close: d.close, byAppointment: Boolean(d.byAppointment), closed: false as const },
      ),
    },
    timeSlots: (c.timeSlots ?? []).map((s) => ({ id: s._key, label: s.label, start: s.start, end: s.end, days: s.days ?? [] })),
    rating: { value: c.googleRating, count: c.googleReviewCount, link: c.reviewsLink ?? "" },
    social: [
      { label: instagramLabel(c.social?.instagram, c.name), icon: "instagram", href: c.social?.instagram ?? "" },
      { label: instagramLabel(c.social?.doctorInstagram, "the doctor"), icon: "instagram", href: c.social?.doctorInstagram ?? "" },
      { label: "Facebook", icon: "facebook", href: c.social?.facebook ?? "" },
      { label: "YouTube", icon: "youtube", href: c.social?.youtube ?? "" },
      { label: "Google Maps", icon: "maps", href: c.social?.googleProfile ?? "" },
    ] as { label: string; icon: "instagram" | "facebook" | "youtube" | "maps"; href: string }[],
    doctorInstagram: c.social?.doctorInstagram ?? "",
    /** Listings that aren't shown as icons but belong to the clinic (for Google) */
    listings: [c.social?.googleProfile, c.social?.justdial].filter((href): href is string => Boolean(href)),
    credit: { text: c.footerCredit?.text ?? "", url: c.footerCredit?.url ?? "" },
  };
}

type GalleryCategory = "smiles" | "treatment" | "clinic" | "team";
const GALLERY_CATEGORIES: GalleryCategory[] = ["smiles", "treatment", "clinic", "team"];
/** Bento tiles that are tall (1 column × 2 rows): portrait smile photos go there */
const TALL_TILES = [3, 6];
const PREVIEW_COUNT = 8;

/**
 * Gallery photos for the home page preview and the /gallery page.
 * - all: every visible photo in the Studio order (smiles only with consent, filtered by the query)
 * - photos: home order: featured first, up to 2 smiles placed in the tall tiles, then the rest
 */
function galleryPhotos(items: NonNullable<GalleryQueryResult>["items"]) {
  const all = items
    .map((p, i) => ({
      id: p._id,
      caption: p.caption ?? "",
      category: (GALLERY_CATEGORIES.includes(p.category as GalleryCategory) ? p.category : "clinic") as GalleryCategory,
      featured: Boolean(p.featured),
      image: toCmsImage(p.image, p.caption || `Photo ${i + 1} of the clinic`),
    }))
    .filter((p): p is typeof p & { image: NonNullable<typeof p.image> } => Boolean(p.image));

  const smiles = all.filter((p) => p.category === "smiles");
  const others = all.filter((p) => p.category !== "smiles");
  const byFeatured = [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)];
  const previewSmiles = smiles.slice(0, 2);
  const preview = byFeatured.slice(0, PREVIEW_COUNT - previewSmiles.length);
  previewSmiles.forEach((smile, i) => preview.splice(Math.min(TALL_TILES[i], preview.length), 0, smile));
  const rest = all.filter((p) => !preview.includes(p));

  return { photos: [...preview, ...rest], all };
}

/** Everything the home page needs, or `null` if the clinic settings can't be loaded. */
export async function getSiteContent() {
  const data = await loadAll();
  if (!data.clinic) return null;

  const clinic = shapeClinic(data.clinic, data.seo);
  const vars = { name: clinic.name, city: clinic.city };
  const filled = fillText(ui, vars);

  // Sections that render nothing (e.g. Reviews while no review has permission) are left out of
  // the navbar and footer links too, so no link points to a missing #section.
  const sectionShown: Record<string, boolean> = {
    "#home": Boolean(data.hero),
    "#about": Boolean(data.about),
    "#services": Boolean(data.services?.section),
    "#results": Boolean(data.results?.section && data.results.cases.length),
    "#doctors": Boolean(data.doctor),
    "#gallery": Boolean(data.gallery?.section && data.gallery.items.length),
    "/gallery": Boolean(data.gallery?.section && data.gallery.items.length),
    "#testimonials": Boolean(data.testimonials?.section && data.testimonials.items.length),
    "#faq": Boolean(data.faq?.section),
    "#booking": Boolean(data.booking),
  };
  const linkShown = (link: { href: string }) => sectionShown[link.href] !== false;
  const text = {
    ...filled,
    nav: { ...filled.nav, links: filled.nav.links.filter(linkShown) },
    footer: { ...filled.footer, quickLinks: filled.footer.quickLinks.filter(linkShown) },
  };

  const reviews = (data.testimonials?.items ?? []).map((t) => ({
    name: t.name,
    treatment: t.treatment ?? "",
    rating: t.rating,
    quote: t.quote,
    photo: toCmsImage(t.photo, t.name),
  }));

  const d = data.doctor;
  const doctor = d
    ? {
        name: d.name,
        shortName: d.shortName,
        title: d.title,
        qualifications: d.qualifications ?? [],
        college: d.college ?? "",
        experienceYears: d.experienceYears,
        languages: d.languages ?? [],
        quote: d.quote ?? "",
        bio: d.bio,
        highlights: (d.highlights ?? []).map((h) => ({ icon: h.icon, text: h.text })),
        photo: toCmsImage(d.photo, d.name),
        avatar: toCmsImage(d.avatar ?? d.photo, d.name),
      }
    : null;
  const doctorVars = { doctor: doctor?.shortName ?? "" };

  return {
    ...clinic,
    ui: text,

    hero: data.hero
      ? {
          badge: data.hero.badge,
          title: headingMarkup(`${data.hero.headlineLine1}\n${data.hero.headlineLine2}`, data.hero.accentWord),
          subtitle: data.hero.paragraph,
          image: toCmsImage(data.hero.image),
          primaryCta: text.hero.primaryCta,
          callCta: text.hero.callCta,
          trust: {
            rating: clinic.rating.value.toFixed(1),
            text: data.hero.trustText,
            // The first patients with permission (photo, or initials if there is no photo)
            avatars: reviews.slice(0, ui.hero.avatarCount).map((r) => ({ name: r.name, photo: r.photo })),
          },
        }
      : null,

    stats: data.stats?.items?.length
      ? data.stats.items.map((s) => ({
          value: s.value,
          decimals: s.decimals ?? 0,
          suffix: s.suffix ?? "",
          star: Boolean(s.showStar),
          label: s.label,
          icon: s.icon,
        }))
      : null,
    statsHeading: text.statsHeading,
    marquee: text.marquee,

    about: data.about
      ? {
          eyebrow: data.about.eyebrow,
          title: headingMarkup(data.about.heading, data.about.accentWord),
          text: data.about.paragraph,
          points: data.about.points ?? [],
          cta: text.about.cta,
          images: [toCmsImage(data.about.mainImage), toCmsImage(data.about.smallImage)] as const,
        }
      : null,

    services: data.services?.section
      ? {
          eyebrow: data.services.section.eyebrow,
          title: headingMarkup(data.services.section.heading, data.services.section.accentWord),
          text: data.services.section.paragraph ?? "",
          ...text.services,
          items: data.services.items.map((s) => ({
            id: s.slug ?? s._id,
            title: s.title,
            description: s.description,
            image: toCmsImage(s.icon, s.title),
            tint: TINTS[s.tint] ?? TINTS.softblue,
            details: { about: s.about, duration: s.duration ?? "", visits: s.visits ?? "", goodFor: s.goodFor ?? [] },
          })),
        }
      : null,

    results:
      data.results?.section && data.results.cases.length
        ? {
            eyebrow: data.results.section.eyebrow,
            title: headingMarkup(data.results.section.heading, data.results.section.accentWord),
            text: data.results.section.paragraph ?? "",
            ...text.results,
            cases: data.results.cases.map((c) => ({
              id: c._id,
              title: c.title,
              treatment: c.treatment ?? "",
              duration: c.duration ?? "",
              visits: c.visits ?? "",
              before: toCmsImage(c.before),
              after: toCmsImage(c.after),
              afterLabel: c.secondLabel === "during" ? text.results.labels.during : text.results.labels.after,
              isIllustration: Boolean(c.isIllustration),
            })),
          }
        : null,

    doctor,
    doctorSection: doctor
      ? {
          eyebrow: "Meet your dentist",
          title: "The person behind every *smile*",
          ...fillText(text.doctorSection, doctorVars),
        }
      : null,

    process: data.process
      ? {
          eyebrow: data.process.eyebrow,
          title: headingMarkup(data.process.heading, data.process.accentWord),
          text: data.process.paragraph,
          steps: (data.process.steps ?? []).map((s, i) => ({
            number: String(i + 1).padStart(2, "0"),
            icon: s.icon,
            title: s.title,
            description: s.description,
          })),
          strip: { text: data.process.stripText ?? "", cta: text.process.strip.cta },
        }
      : null,

    testimonials:
      data.testimonials?.section && reviews.length
        ? {
            eyebrow: data.testimonials.section.eyebrow,
            title: headingMarkup(data.testimonials.section.heading, data.testimonials.section.accentWord),
            summary: {
              rating: clinic.rating.value,
              count: clinic.rating.count,
              countLabel: text.testimonials.countLabel,
              link: clinic.rating.link,
              linkLabel: text.testimonials.linkLabel,
            },
            labels: text.testimonials.labels,
            items: reviews,
          }
        : null,

    faq: data.faq?.section
      ? {
          eyebrow: data.faq.section.eyebrow,
          title: headingMarkup(data.faq.section.heading, data.faq.section.accentWord),
          text: data.faq.section.paragraph ?? "",
          contact: text.faq.contact,
          items: data.faq.items.map((f) => ({ question: f.question, answer: f.answer })),
        }
      : null,

    gallery:
      data.gallery?.section && data.gallery.items.length
        ? {
            eyebrow: data.gallery.section.eyebrow,
            title: headingMarkup(data.gallery.section.heading, data.gallery.section.accentWord),
            text: data.gallery.section.paragraph ?? "",
            ...text.gallery,
            ...galleryPhotos(data.gallery.items),
          }
        : null,

    booking: data.booking
      ? {
          eyebrow: data.booking.eyebrow,
          title: headingMarkup(data.booking.heading, data.booking.accentWord),
          text: data.booking.paragraph,
          image: toCmsImage(data.booking.image),
          ...text.booking,
        }
      : null,

    footer: { ...text.footer, credit: clinic.credit, wordmark: clinic.name },
    quickActions: text.quickActions,
    seo: data.seo
      ? { title: data.seo.title, description: data.seo.description, ogImage: toCmsImage(data.seo.ogImage, data.seo.title) }
      : null,
  };
}

export type SiteContent = NonNullable<Awaited<ReturnType<typeof getSiteContent>>>;
