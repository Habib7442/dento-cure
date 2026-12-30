/**
 * One-time import of the original website content (scripts/seed-data.ts) into Sanity.
 * It has already run: Sanity is now the source of truth, edit content in /studio.
 *
 *   npm run seed -- "<path to the dentocure-images folder>" [--with-patient-photos]
 *
 * - Uploads the images from /public and from the clinic's photo folder (about, doctor,
 *   gallery, results). Sanity skips files it already has.
 * - Every document has a fixed id, so running it again never makes duplicates.
 * - Needs SANITY_API_WRITE_TOKEN in .env.local. Server/CLI only — never import this in the app.
 *
 * The "/images/..." files were removed from /public after the import. To run it again on an
 * empty dataset, restore them first: git checkout 8a81af3 -- public/images
 *
 * Careful: running it again OVERWRITES any edits made in the Studio.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SanityDocument } from "@sanity/client";
import { LexoRank } from "lexorank";
import { apiVersion, sanityProject, sanityWriteToken } from "../sanity/env";
import { site } from "./seed-data";

process.loadEnvFile(path.join(process.cwd(), ".env.local"));

const client = createClient({ ...sanityProject(), apiVersion, token: sanityWriteToken(), useCdn: false });

const failures: string[] = [];

/* ---------------- helpers ---------------- */

type ImageValue = { _type: "image"; asset: { _type: "reference"; _ref: string }; alt: string };
const uploaded = new Map<string, string>();

// The clinic's real photos (about, doctor, gallery, results), passed as the first argument
const args = process.argv.slice(2);
const photosArg = args.find((a) => !a.startsWith("--"));
const photosDir = photosArg ? path.resolve(photosArg) : undefined;
// Real patients' before/after photos. Sanity image URLs are public to anyone who has the link
// (dataset privacy, the consent box and the website filter don't change that), so they are only
// uploaded when the patients' approval is confirmed and the flag is passed.
const withPatientPhotos = args.includes("--with-patient-photos");

/**
 * Uploads a file once and returns an image field value (or undefined if it failed).
 * "/images/x.jpg" is read from /public; "photos:gallery/gallery-01.webp" from the photo folder.
 */
async function image(src: string | null | undefined, alt: string): Promise<ImageValue | undefined> {
  if (!src) return undefined;
  try {
    let assetId = uploaded.get(src);
    if (!assetId) {
      if (src.startsWith("photos:") && !photosDir) throw new Error("photo folder not given (npm run seed -- <folder>)");
      const file = src.startsWith("photos:")
        ? path.join(photosDir!, src.slice("photos:".length))
        : path.join(process.cwd(), "public", src.replace(/^\//, ""));
      const asset = await client.assets.upload("image", await readFile(file), { filename: path.basename(file) });
      assetId = asset._id;
      uploaded.set(src, assetId);
      console.log(`  image  ${src}`);
    }
    return { _type: "image", asset: { _type: "reference", _ref: assetId }, alt };
  } catch (error) {
    failures.push(`Image ${src}: ${(error as Error).message}`);
    return undefined;
  }
}

/** "Dentistry that feels *calm,* not clinical" -> heading without markers, accent word "calm" */
function splitHeading(title: string) {
  const accent = title.match(/\*([^*]+)\*/)?.[1] ?? "";
  const heading = title
    .replace(/\*/g, "")
    .split("|")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .join("\n");
  return { heading, accentWord: accent.replace(/[^\p{L}\p{N}'’-]+/gu, "").trim() };
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** Order ranks for orderable lists (same format the plugin uses). */
function ranks(count: number) {
  const out: string[] = [];
  let rank = LexoRank.min();
  for (let i = 0; i < count; i++) {
    rank = rank.genNext().genNext();
    out.push(rank.toString());
  }
  return out;
}

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const tints: Record<string, string> = { "#BFD3FF": "softblue", "#E4F7A8": "lime", "#FFFFFF": "white" };

async function main() {
/* ---------------- build documents ---------------- */

const docs: (Partial<SanityDocument> & { _id: string; _type: string })[] = [];
const { contact } = site;

// Clinic settings
const socialHref = (icon: string) => site.social.find((s) => s.icon === icon)?.href || undefined;
docs.push({
  _id: "clinicSettings",
  _type: "clinicSettings",
  name: site.name,
  fullName: site.fullName,
  city: site.city,
  phone: contact.phone,
  whatsapp: contact.whatsapp,
  email: contact.email,
  address: {
    street: contact.address.street,
    area: contact.address.area,
    city: contact.address.city,
    district: contact.address.district,
    state: contact.address.state,
    postalCode: contact.address.postalCode,
  },
  mapsLink: contact.mapsLink,
  mapsEmbed: contact.mapsEmbed,
  geo: { latitude: contact.geo.latitude, longitude: contact.geo.longitude },
  openingHours: site.openingHours.days.map((d) => ({
    _key: key(d.day),
    _type: "dayHours",
    day: d.day,
    closed: Boolean(d.closed),
    ...(d.closed ? {} : { open: d.open, close: d.close, byAppointment: Boolean(d.byAppointment) }),
  })),
  // A slot is offered on days where at least half of it falls inside the opening hours (same rule as the site)
  timeSlots: site.booking.form.timeSlots.map((slot) => {
    const start = toMinutes(slot.start);
    const end = toMinutes(slot.end);
    const days = site.openingHours.days
      .filter((d) => {
        if (d.closed) return false;
        const overlap = Math.min(end, toMinutes(d.close)) - Math.max(start, toMinutes(d.open));
        return overlap >= (end - start) / 2;
      })
      .map((d) => d.day);
    return { _key: slot.id, _type: "timeSlot", label: slot.label, start: slot.start, end: slot.end, days };
  }),
  googleRating: site.testimonials.summary.rating,
  googleReviewCount: site.testimonials.summary.count,
  reviewsLink: site.testimonials.summary.link,
  social: {
    instagram: socialHref("instagram"),
    doctorInstagram: socialHref("instagram-doctor"),
    facebook: socialHref("facebook"),
    youtube: socialHref("youtube"),
    googleProfile: socialHref("maps"),
  },
  footerCredit: { text: site.footer.credit.text, url: site.footer.credit.url },
});

// SEO and sharing
docs.push({
  _id: "seoSettings",
  _type: "seoSettings",
  title: site.seo.title,
  description: site.seo.description,
  siteUrl: site.url,
  ogImage: await image(site.seo.ogImage.url, site.seo.ogImage.alt),
});

// Hero
const [line1 = "", line2 = ""] = site.hero.title.split("|").map((l) => l.replace(/\*/g, "").trim());
docs.push({
  _id: "hero",
  _type: "hero",
  badge: `${site.hero.badge} ${site.city}`,
  headlineLine1: line1,
  headlineLine2: line2,
  accentWord: splitHeading(site.hero.title).accentWord,
  paragraph: site.hero.subtitle,
  image: await image(site.hero.image.src, site.hero.image.alt),
  trustText: site.hero.trust.text,
});

// Stats
docs.push({
  _id: "stats",
  _type: "stats",
  items: site.stats.map((s, i) => ({
    _key: `stat-${i + 1}`,
    _type: "stat",
    value: s.value,
    suffix: s.suffix,
    decimals: "decimals" in s ? s.decimals : 0,
    showStar: "star" in s ? s.star : false,
    label: s.label,
    icon: s.icon,
  })),
});

// About
docs.push({
  _id: "about",
  _type: "about",
  eyebrow: site.about.eyebrow,
  ...splitHeading(site.about.title),
  paragraph: site.about.text,
  points: [...site.about.points],
  mainImage: await image("photos:about/about-1.webp", "Dr. Majumder checking a patient in the dental chair at Dent-O-Care"),
  smallImage: await image("photos:about/about-2.webp", "Treatment room at Dent-O-Care with a dental chair and modern equipment"),
});

// Doctor
const d = site.doctor;
docs.push({
  _id: "doctor",
  _type: "doctor",
  name: d.name,
  shortName: d.shortName,
  title: d.title,
  qualifications: [...d.qualifications],
  college: d.college,
  experienceYears: d.experienceYears,
  languages: [...d.languages],
  quote: d.quote,
  bio: d.bio,
  highlights: d.highlights.map((h) => ({ _key: h.icon, _type: "highlight", icon: h.icon, text: h.text })),
  photo: await image("photos:doctor/doctor.webp", d.photoAlt),
  avatar: await image("photos:doctor/doctor-avatar.webp", d.photoAlt),
});

// Process
docs.push({
  _id: "process",
  _type: "process",
  eyebrow: site.process.eyebrow,
  ...splitHeading(site.process.title),
  paragraph: site.process.text,
  steps: site.process.steps.map((s) => ({ _key: `step-${s.number}`, _type: "step", icon: s.icon, title: s.title, description: s.description })),
  stripText: site.process.strip.text,
});

// Section texts
const section = (id: string, eyebrow: string, title: string, paragraph?: string) =>
  docs.push({ _id: id, _type: id, eyebrow, ...splitHeading(title), ...(paragraph ? { paragraph } : {}) });
section("servicesSection", site.services.eyebrow, site.services.title, site.services.text);
section("resultsSection", site.results.eyebrow, site.results.title, site.results.text);
section("testimonialsSection", site.testimonials.eyebrow, site.testimonials.title);
section("faqSection", site.faq.eyebrow, site.faq.title, site.faq.text);
section("bookingSection", site.booking.eyebrow, site.booking.title, site.booking.text);
Object.assign(docs.at(-1)!, { image: await image(site.booking.image.src, site.booking.image.alt) });
// The website has no gallery yet: starter texts the clinic can change in the Studio
section(
  "gallerySection",
  "Our clinic",
  "A look *inside* Dent-O-Care",
  "A calm, clean and modern space, designed to help you feel at ease from the moment you walk in.",
);

// Services (ordered)
const serviceRanks = ranks(site.services.items.length);
for (const [i, s] of site.services.items.entries()) {
  docs.push({
    _id: `service-${s.id}`,
    _type: "service",
    orderRank: serviceRanks[i],
    title: s.title,
    slug: { _type: "slug", current: s.id },
    description: s.description,
    icon: await image(s.image, s.imageAlt),
    tint: tints[s.tint] ?? "softblue",
    about: s.details.about,
    duration: s.details.duration,
    visits: s.details.visits,
    goodFor: [...s.details.goodFor],
  });
}

// Before/after cases (ordered). Consent is NOT ticked: the clinic ticks it once the patient agrees.
// Treatment, duration and visits are left for the clinic to fill in.
const realCases = [
  { n: 1, title: "Front teeth restored", second: "after" },
  { n: 2, title: "Full smile restoration", second: "after" },
  { n: 3, title: "Braces in progress", second: "during" },
  { n: 4, title: "Gap filled", second: "after" },
  { n: 5, title: "Smile restoration", second: "after" },
] as const;
const caseRanks = ranks(realCases.length + site.results.cases.length);
for (const [i, c] of realCases.entries()) {
  if (!withPatientPhotos) break;
  docs.push({
    _id: `case-real-${c.n}`,
    _type: "beforeAfterCase",
    orderRank: caseRanks[i],
    consent: false,
    title: c.title,
    before: await image(`photos:results/case-${c.n}-before.webp`, "Close-up of the patient's teeth before treatment"),
    after: await image(
      `photos:results/case-${c.n}-${c.second}.webp`,
      c.second === "during" ? "The same patient's teeth during treatment" : "The same patient's teeth after treatment",
    ),
    secondLabel: c.second,
    layout: "slider",
    isIllustration: false,
  });
}
// The sample illustration from the first version of the site
for (const [i, c] of site.results.cases.entries()) {
  docs.push({
    _id: `case-${c.id}`,
    _type: "beforeAfterCase",
    orderRank: caseRanks[realCases.length + i],
    consent: false,
    title: c.title,
    treatment: c.treatment,
    duration: c.duration,
    visits: c.visits,
    before: await image(c.before.src, c.before.alt),
    after: await image(c.after.src, c.after.alt),
    secondLabel: "after",
    layout: "slider",
    isIllustration: Boolean(c.isIllustration),
  });
}

// Testimonials (ordered). Permission is NOT ticked: these are placeholder reviews.
const reviewRanks = ranks(site.testimonials.items.length);
for (const [i, t] of site.testimonials.items.entries()) {
  docs.push({
    _id: `testimonial-${key(t.name)}`,
    _type: "testimonial",
    orderRank: reviewRanks[i],
    permission: false,
    name: t.name,
    treatment: t.treatment,
    rating: t.rating,
    quote: t.quote,
    photo: await image(t.photo, `Photo of ${t.name}`),
    source: "google",
  });
}

// Gallery photos (ordered). The first few are featured.
const galleryAlts = [
  "Dr. Majumder and his assistant treating a patient in the dental chair",
  "Dr. Majumder in a face shield treating a patient, with his assistant beside him",
  "Close-up of Dr. Majumder carefully treating a patient",
  "Dr. Majumder and his assistant at work in the treatment room",
  "Dr. Majumder standing beside a patient in the dental chair",
  "A patient relaxing in the dental chair during a check-up",
  "Dr. Majumder preparing equipment in the treatment room",
  "Dr. Majumder treating a patient, seen from the side",
  "Certificates and awards on the clinic wall",
  "Dr. Majumder at his desk in the consultation room",
  "The bright, clean treatment room at Dent-O-Care",
  "Dr. Majumder working with a patient in the dental chair",
  "Dr. Majumder treating a patient under the dental light",
  "A patient being treated in the modern dental chair",
  "Dr. Majumder focused on a patient's treatment",
  "Dr. Majumder and a patient during treatment",
  "Dr. Majumder treating a patient while a family member watches",
  "Dr. Majumder at his consultation desk",
];
const galleryRanks = ranks(galleryAlts.length);
for (const [i, alt] of galleryAlts.entries()) {
  const n = String(i + 1).padStart(2, "0");
  docs.push({
    _id: `gallery-${n}`,
    _type: "galleryPhoto",
    orderRank: galleryRanks[i],
    image: await image(`photos:gallery/gallery-${n}.webp`, alt),
    featured: ["01", "05", "11"].includes(n),
  });
}

// FAQs (ordered)
const faqRanks = ranks(site.faq.items.length);
site.faq.items.forEach((f, i) => {
  docs.push({ _id: `faq-${i + 1}`, _type: "faq", orderRank: faqRanks[i], question: f.question, answer: f.answer });
});

/* ---------------- write ---------------- */

// Drop undefined fields (e.g. a missing image) so they don't end up as nulls
const clean = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const tx = client.transaction();
for (const doc of docs) tx.createOrReplace(clean(doc) as SanityDocument);

try {
  await tx.commit();
  console.log(`\nCreated or updated ${docs.length} documents and ${uploaded.size} images.`);
} catch (error) {
  failures.push(`Saving documents: ${(error as Error).message}`);
}

const counts = docs.reduce<Record<string, number>>((acc, doc) => ({ ...acc, [doc._type]: (acc[doc._type] ?? 0) + 1 }), {});
console.table(counts);

if (failures.length) {
  console.error("\nSome things failed:");
  for (const f of failures) console.error("  - " + f);
  process.exitCode = 1;
} else {
  console.log("Everything imported without errors.");
}
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
