import { defineField, defineType } from "sanity";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { BadgeHelp, Camera, MessageSquareHeart, SplitSquareHorizontal, Syringe } from "lucide-react";
import { CONFIRM_NOTE, imageField } from "../lib/fields";

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */
export const service = defineType({
  name: "service",
  title: "Services",
  type: "document",
  icon: Syringe,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "service" }),
    defineField({ name: "title", title: "Treatment name", type: "string", validation: (rule) => rule.required().max(30) }),
    defineField({
      name: "slug",
      title: "Short link name",
      type: "slug",
      description: "Used in booking links (e.g. ?service=whitening). Lowercase letters and dashes only. Click “Generate” to make it from the name.",
      options: { source: "title", maxLength: 30 },
      validation: (rule) =>
        rule.required().custom((slug) =>
          !slug?.current || /^[a-z0-9-]+$/.test(slug.current) ? true : "Use only lowercase letters, numbers and dashes",
        ),
    }),
    defineField({
      name: "description",
      title: "Short description",
      type: "string",
      description: "One short line on the card. Keep it under about 47 characters so it fits on every screen.",
      validation: (rule) => [rule.required(), rule.max(60), rule.max(47).warning("May wrap onto a third line on small screens")],
    }),
    imageField({ name: "icon", title: "3D icon", description: "Transparent PNG illustration shown on the card." }),
    defineField({
      name: "tint",
      title: "Card colour",
      type: "string",
      description: "Mix the colours so neighbouring cards look different.",
      options: {
        list: [
          { title: "Soft blue", value: "softblue" },
          { title: "Pale lime", value: "lime" },
          { title: "White", value: "white" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "softblue",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "about",
      title: "Popup explanation",
      type: "text",
      rows: 4,
      description: "Shown when a visitor opens the treatment. Explain it in simple, friendly words.",
      validation: (rule) => rule.required().max(400),
    }),
    defineField({ name: "duration", title: "How long it takes", type: "string", description: "e.g. 30–45 minutes", validation: (rule) => rule.max(30) }),
    defineField({ name: "visits", title: "Number of visits", type: "string", description: "e.g. 1–2 visits", validation: (rule) => rule.max(30) }),
    defineField({
      name: "goodFor",
      title: "Good for",
      type: "array",
      of: [{ type: "string", validation: (rule) => rule.max(50) }],
      description: "Short points, e.g. “Yellow or dull teeth”.",
      validation: (rule) => rule.max(5),
    }),
  ],
  preview: { select: { title: "title", subtitle: "description", media: "icon" } },
});

/* ------------------------------------------------------------------ */
/* Before / after cases                                                */
/* ------------------------------------------------------------------ */
export const beforeAfterCase = defineType({
  name: "beforeAfterCase",
  title: "Before/after cases",
  type: "document",
  icon: SplitSquareHorizontal,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "beforeAfterCase" }),
    defineField({
      name: "consent",
      title: "Patient consent received",
      type: "boolean",
      initialValue: false,
      description: "Tick only when the patient has given written permission to show these photos. Unticked cases are hidden on the website.",
      validation: (rule) => rule.custom((v) => (v ? true : "Hidden on the website until consent is ticked")).warning(),
    }),
    defineField({ name: "title", title: "Title", type: "string", description: "e.g. Whitening + alignment", validation: (rule) => rule.required().max(40) }),
    defineField({ name: "treatment", title: "Treatment", type: "string", validation: (rule) => rule.max(30) }),
    defineField({ name: "duration", title: "Duration", type: "string", description: "e.g. 6 months", validation: (rule) => rule.max(20) }),
    defineField({ name: "visits", title: "Visits", type: "string", description: "e.g. 8 visits", validation: (rule) => rule.max(20) }),
    imageField({ name: "before", title: "Before photo" }),
    imageField({ name: "after", title: "After photo", description: "Take it from the same angle and distance as the before photo." }),
    defineField({
      name: "secondLabel",
      title: "Label on the second photo",
      type: "string",
      options: {
        list: [
          { title: "After", value: "after" },
          { title: "During treatment", value: "during" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "after",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "layout",
      title: "Layout",
      type: "string",
      options: {
        list: [
          { title: "Slider", value: "slider" },
          { title: "Side by side", value: "side-by-side" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "slider",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "isIllustration",
      title: "Sample illustration (not a real patient)",
      type: "boolean",
      initialValue: false,
      description: "Shows a small “Illustration” tag. Use for sample images until real patient photos are added.",
    }),
  ],
  preview: {
    select: { title: "title", treatment: "treatment", consent: "consent", media: "after" },
    prepare: ({ title, treatment, consent, media }) => ({
      title,
      subtitle: consent ? treatment || "Shown on website" : `⚠ Hidden on website until consent is ticked${treatment ? ` · ${treatment}` : ""}`,
      media,
    }),
  },
});

/* ------------------------------------------------------------------ */
/* Gallery photos                                                      */
/* ------------------------------------------------------------------ */
export const galleryPhoto = defineType({
  name: "galleryPhoto",
  title: "Gallery photos",
  type: "document",
  icon: Camera,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "galleryPhoto" }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      description: "Which tab the photo appears under on the Gallery page.",
      options: {
        list: [
          { title: "Clinic", value: "clinic" },
          { title: "Treatment", value: "treatment" },
          { title: "Team", value: "team" },
          { title: "Smiles (patient photos)", value: "smiles" },
        ],
        layout: "dropdown",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "consent",
      title: "Patient consent received",
      type: "boolean",
      initialValue: false,
      hidden: ({ parent }) => parent?.category !== "smiles",
      description: "Tick only when the patient has given written permission to show this photo. Unticked smiles are hidden on the website.",
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.parent as { category?: string } | undefined)?.category !== "smiles" || value ? true : "Hidden on website until consent is ticked",
        ).warning(),
    }),
    imageField({ name: "image", title: "Photo" }),
    defineField({ name: "caption", title: "Caption (optional)", type: "string", validation: (rule) => rule.max(80) }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
      description: "Featured photos appear first in the gallery.",
    }),
  ],
  preview: {
    select: { caption: "caption", alt: "image.alt", featured: "featured", category: "category", consent: "consent", media: "image" },
    prepare: ({ caption, alt, featured, category, consent, media }) => ({
      title: caption || alt || "Photo",
      subtitle: [
        category ? category[0].toUpperCase() + category.slice(1) : "⚠ No category",
        featured && "★ Featured",
        category === "smiles" && !consent && "⚠ Hidden on website until consent is ticked",
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */
export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonials",
  type: "document",
  icon: MessageSquareHeart,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "testimonial" }),
    defineField({
      name: "permission",
      title: "Patient permission received",
      type: "boolean",
      initialValue: false,
      description: "Tick only when the patient agreed to show their review. Unticked reviews are hidden on the website.",
      validation: (rule) => rule.custom((v) => (v ? true : "Hidden on the website until permission is ticked")).warning(),
    }),
    defineField({ name: "name", title: "Patient name", type: "string", description: "First name and initial is enough, e.g. “Ruma D.”", validation: (rule) => rule.required().max(30) }),
    defineField({ name: "treatment", title: "Treatment", type: "string", validation: (rule) => rule.max(30) }),
    defineField({
      name: "rating",
      title: "Rating",
      type: "number",
      options: { list: [5, 4, 3, 2, 1], layout: "radio", direction: "horizontal" },
      initialValue: 5,
      validation: (rule) => rule.required().integer().min(1).max(5),
    }),
    defineField({
      name: "quote",
      title: "Review",
      type: "text",
      rows: 4,
      description: "Keep it short (about 160 characters) so it fits nicely.",
      validation: (rule) => [rule.required(), rule.max(260), rule.max(180).warning("Long reviews may not fit in 4 lines")],
    }),
    imageField({ name: "photo", title: "Photo (optional)", required: false, description: "If empty, the patient's initials are shown." }),
    defineField({
      name: "source",
      title: "Where the review came from",
      type: "string",
      options: {
        list: [
          { title: "Google", value: "google" },
          { title: "WhatsApp", value: "whatsapp" },
          { title: "In person", value: "in-person" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "google",
    }),
  ],
  preview: {
    select: { name: "name", treatment: "treatment", permission: "permission", media: "photo" },
    prepare: ({ name, treatment, permission, media }) => ({
      title: name,
      subtitle: `${treatment ?? ""}${permission ? "" : " · ⚠ no permission yet (hidden)"}`,
      media,
    }),
  },
});

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */
export const faq = defineType({
  name: "faq",
  title: "FAQs",
  type: "document",
  icon: BadgeHelp,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "faq" }),
    defineField({ name: "question", title: "Question", type: "string", validation: (rule) => rule.required().max(100) }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "text",
      rows: 4,
      description: "Keep answers short and accurate — they also appear in Google search. " + CONFIRM_NOTE,
      validation: (rule) => rule.required().max(500),
    }),
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});
