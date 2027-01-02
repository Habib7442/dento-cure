import { defineQuery } from "next-sanity";

/**
 * GROQ queries, one per section. Run `npm run typegen` after changing them
 * to update the TypeScript types in ./types.ts.
 */

// Every image comes with its size, blur placeholder (lqip), crop, hotspot and alt text
const IMAGE = `{
  alt,
  crop,
  hotspot,
  "asset": asset->{ _id, url, metadata { lqip, dimensions { width, height } } }
}`;

export const clinicSettingsQuery = defineQuery(`*[_type == "clinicSettings" && _id == "clinicSettings"][0]{
  name, fullName, alternateNames, city, phone, whatsapp, email,
  address { street, area, city, district, state, postalCode },
  mapsLink, mapsEmbed, geo { latitude, longitude },
  openingHours[]{ day, closed, open, close, byAppointment },
  timeSlots[]{ _key, label, start, end, days },
  googleRating, googleReviewCount, reviewsLink,
  social { instagram, doctorInstagram, facebook, youtube, googleProfile, justdial },
  footerCredit { text, url }
}`);

export const seoSettingsQuery = defineQuery(`*[_type == "seoSettings" && _id == "seoSettings"][0]{
  title, description, siteUrl,
  ogImage ${IMAGE}
}`);

export const heroQuery = defineQuery(`*[_type == "hero" && _id == "hero"][0]{
  badge, headlineLine1, headlineLine2, accentWord, paragraph, trustText,
  image ${IMAGE}
}`);

export const statsQuery = defineQuery(`*[_type == "stats" && _id == "stats"][0]{
  items[]{ _key, value, suffix, decimals, showStar, label, icon }
}`);

export const aboutQuery = defineQuery(`*[_type == "about" && _id == "about"][0]{
  eyebrow, heading, accentWord, paragraph, points,
  mainImage ${IMAGE},
  smallImage ${IMAGE}
}`);

export const doctorQuery = defineQuery(`*[_type == "doctor" && _id == "doctor"][0]{
  name, shortName, title, qualifications, college, experienceYears,
  languages, quote, bio,
  highlights[]{ _key, icon, text },
  photo ${IMAGE},
  avatar ${IMAGE}
}`);

export const processQuery = defineQuery(`*[_type == "process" && _id == "process"][0]{
  eyebrow, heading, accentWord, paragraph, stripText,
  steps[]{ _key, icon, title, description }
}`);

export const servicesQuery = defineQuery(`{
  "section": *[_type == "servicesSection" && _id == "servicesSection"][0]{ eyebrow, heading, accentWord, paragraph },
  "items": *[_type == "service" && defined(slug.current)] | order(orderRank) {
    _id, title, "slug": slug.current, description, tint, about, duration, visits, goodFor,
    icon ${IMAGE}
  }
}`);

// Only cases with patient consent are shown on the website
export const resultsQuery = defineQuery(`{
  "section": *[_type == "resultsSection" && _id == "resultsSection"][0]{ eyebrow, heading, accentWord, paragraph },
  "cases": *[_type == "beforeAfterCase" && consent == true] | order(orderRank) {
    _id, title, treatment, duration, visits, secondLabel, layout, isIllustration,
    before ${IMAGE},
    after ${IMAGE}
  }
}`);

// Only reviews with patient permission are shown on the website
export const testimonialsQuery = defineQuery(`{
  "section": *[_type == "testimonialsSection" && _id == "testimonialsSection"][0]{ eyebrow, heading, accentWord, paragraph },
  "items": *[_type == "testimonial" && permission == true] | order(orderRank) {
    _id, name, treatment, rating, quote, source,
    photo ${IMAGE}
  }
}`);

export const faqQuery = defineQuery(`{
  "section": *[_type == "faqSection" && _id == "faqSection"][0]{ eyebrow, heading, accentWord, paragraph },
  "items": *[_type == "faq"] | order(orderRank) { _id, question, answer }
}`);

// In the Studio order. Patient smile photos are only included once consent is ticked.
export const galleryQuery = defineQuery(`{
  "section": *[_type == "gallerySection" && _id == "gallerySection"][0]{ eyebrow, heading, accentWord, paragraph },
  "items": *[_type == "galleryPhoto" && defined(image.asset) && (category != "smiles" || consent == true)] | order(orderRank) {
    _id, caption, category, featured,
    image ${IMAGE}
  }
}`);

export const bookingQuery = defineQuery(`*[_type == "bookingSection" && _id == "bookingSection"][0]{
  eyebrow, heading, accentWord, paragraph,
  image ${IMAGE}
}`);

/** Newest change to any published content: the sitemap's lastModified. */
export const lastUpdatedQuery = defineQuery(`*[!(_id in path("drafts.**")) && !(_type match "sanity.*") && !(_type match "system.*")] | order(_updatedAt desc)[0]._updatedAt`);
