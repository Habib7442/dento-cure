import { about, clinicSettings, doctor, hero, process, seoSettings, stats } from "./singletons";
import { bookingSection, faqSection, gallerySection, resultsSection, servicesSection, testimonialsSection } from "./sections";
import { beforeAfterCase, faq, galleryPhoto, service, testimonial } from "./lists";

export const schemaTypes = [
  // One-of-a-kind documents
  clinicSettings,
  seoSettings,
  hero,
  stats,
  about,
  doctor,
  process,
  // Section texts
  faqSection,
  testimonialsSection,
  gallerySection,
  resultsSection,
  servicesSection,
  bookingSection,
  // Lists
  service,
  beforeAfterCase,
  galleryPhoto,
  testimonial,
  faq,
];

/** Singleton types. Their document id is the same as the type name (e.g. "clinicSettings"). */
export const SINGLETON_TYPES = new Set([
  "clinicSettings",
  "seoSettings",
  "hero",
  "stats",
  "about",
  "doctor",
  "process",
  "faqSection",
  "testimonialsSection",
  "gallerySection",
  "resultsSection",
  "servicesSection",
  "bookingSection",
]);
