import { defineType } from "sanity";
import { CalendarCheck, HelpCircle, Images, MessageSquareQuote, Sparkle, TextQuote } from "lucide-react";
import type { ComponentType } from "react";
import { imageField, sectionTextFields } from "../lib/fields";

/** Small "section texts" documents: eyebrow, heading, accent word and paragraph. */
function sectionTexts(name: string, title: string, icon: ComponentType, paragraphRequired = true) {
  return defineType({
    name,
    title,
    type: "document",
    icon,
    fields: sectionTextFields({ paragraphRequired }),
    preview: { select: { subtitle: "heading" }, prepare: ({ subtitle }) => ({ title, subtitle }) },
  });
}

export const faqSection = sectionTexts("faqSection", "FAQ section", HelpCircle);
export const testimonialsSection = sectionTexts("testimonialsSection", "Testimonials section", MessageSquareQuote, false);
export const gallerySection = sectionTexts("gallerySection", "Gallery section", Images);
export const resultsSection = sectionTexts("resultsSection", "Results section", Sparkle);
export const servicesSection = sectionTexts("servicesSection", "Services section", TextQuote);
const bookingTexts = sectionTexts("bookingSection", "Booking section", CalendarCheck);
export const bookingSection = defineType({
  ...bookingTexts,
  fields: [
    ...sectionTextFields(),
    imageField({ name: "image", title: "Photo", description: "Photo next to the booking form (the clinic address and hours are shown on top of it)." }),
  ],
});
