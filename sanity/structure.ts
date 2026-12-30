import type { StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import {
  BadgeHelp,
  BarChart3,
  Building2,
  CalendarCheck,
  Camera,
  HelpCircle,
  Images,
  Info,
  ListOrdered,
  MessageSquareHeart,
  MessageSquareQuote,
  Search,
  Sparkle,
  Sparkles,
  SplitSquareHorizontal,
  Stethoscope,
  Syringe,
  TextQuote,
  Type,
} from "lucide-react";
import type { ComponentType } from "react";

/** Studio sidebar, in the same order as the website. */
export const structure: StructureResolver = (S, context) => {
  const single = (type: string, title: string, icon: ComponentType) =>
    S.listItem()
      .id(type)
      .title(title)
      .icon(icon)
      .child(S.document().schemaType(type).documentId(type).title(title));

  const ordered = (type: string, title: string, icon: ComponentType) =>
    orderableDocumentListDeskItem({ type, title, icon, S, context });

  return S.list()
    .title("Website content")
    .items([
      single("clinicSettings", "Clinic settings", Building2),
      single("seoSettings", "SEO and sharing", Search),
      S.divider(),
      single("hero", "Hero", Sparkles),
      single("stats", "Stats", BarChart3),
      single("about", "About", Info),
      ordered("service", "Services", Syringe),
      ordered("beforeAfterCase", "Before/after cases", SplitSquareHorizontal),
      single("doctor", "Doctor", Stethoscope),
      ordered("galleryPhoto", "Gallery photos", Camera),
      single("process", "Process", ListOrdered),
      ordered("testimonial", "Testimonials", MessageSquareHeart),
      ordered("faq", "FAQs", BadgeHelp),
      S.divider(),
      S.listItem()
        .id("sectionTexts")
        .title("Section texts")
        .icon(Type)
        .child(
          S.list()
            .title("Section texts")
            .items([
              single("servicesSection", "Services section", TextQuote),
              single("resultsSection", "Results section", Sparkle),
              single("gallerySection", "Gallery section", Images),
              single("testimonialsSection", "Testimonials section", MessageSquareQuote),
              single("faqSection", "FAQ section", HelpCircle),
              single("bookingSection", "Booking section", CalendarCheck),
            ]),
        ),
    ]);
};
