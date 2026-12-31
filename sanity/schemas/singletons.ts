import { defineArrayMember, defineField, defineType } from "sanity";
import { BarChart3, Building2, Info, ListOrdered, Search, Sparkles, Stethoscope } from "lucide-react";
import {
  accentWordField,
  CONFIRM_NOTE,
  eyebrowField,
  headingField,
  imageField,
  paragraphField,
  phoneValidation,
  timeValidation,
  WEEKDAYS,
} from "../lib/fields";

/* ------------------------------------------------------------------ */
/* Clinic settings                                                     */
/* ------------------------------------------------------------------ */
export const clinicSettings = defineType({
  name: "clinicSettings",
  title: "Clinic settings",
  type: "document",
  icon: Building2,
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "contact", title: "Contact & address" },
    { name: "hours", title: "Opening hours" },
    { name: "booking", title: "Booking times" },
    { name: "online", title: "Google & social" },
    { name: "footer", title: "Footer" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Clinic name",
      type: "string",
      group: "basics",
      description: "Short name used in the logo, buttons and messages, e.g. “Dent-O-Care”.",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "fullName",
      title: "Full clinic name",
      type: "string",
      group: "basics",
      description: "The full official name, used for Google search results.",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "alternateNames",
      title: "Other names",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      group: "basics",
      description: "Other spellings people search for, e.g. “Dent-0-Care”, “Dentocare”. Only used for Google, not shown on the page.",
    }),
    defineField({
      name: "city",
      title: "Town / city",
      type: "string",
      group: "basics",
      description: "Shown in the label at the top of the page, e.g. “Gentle dentistry in Sribhumi”.",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "phone",
      title: "Phone number",
      type: "string",
      group: "contact",
      description: "10-digit mobile number. You can write it with spaces, e.g. +91 93652 10128.",
      validation: phoneValidation,
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: "10-digit number that receives WhatsApp bookings. Confirm it is the same as the phone number.",
      validation: phoneValidation,
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
      description: CONFIRM_NOTE,
      validation: (rule) => rule.email().error("Please enter a valid email address"),
    }),
    defineField({
      name: "address",
      title: "Address",
      type: "object",
      group: "contact",
      options: { collapsible: false },
      fields: [
        defineField({ name: "street", title: "Street", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "area", title: "Area / landmark", type: "string" }),
        defineField({ name: "city", title: "Town / city", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "district", title: "District", type: "string" }),
        defineField({ name: "state", title: "State", type: "string", validation: (rule) => rule.required() }),
        defineField({
          name: "postalCode",
          title: "PIN code",
          type: "string",
          validation: (rule) => rule.required().regex(/^\d{6}$/, { name: "6-digit PIN code" }),
        }),
      ],
    }),
    defineField({
      name: "mapsLink",
      title: "Google Maps link",
      type: "url",
      group: "contact",
      description: "Opens when visitors tap “Get directions”. Paste the “Share” link from Google Maps.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mapsEmbed",
      title: "Google Maps embed URL",
      type: "url",
      group: "contact",
      description: "The map shown in the footer. In Google Maps: Share → Embed a map → copy only the link inside src=\"…\".",
    }),
    defineField({
      name: "geo",
      title: "Map pin (coordinates)",
      type: "object",
      group: "contact",
      description:
        "The clinic's exact location, for Google search results. In Google Maps, right-click the clinic's pin and click the numbers at the top to copy them (latitude, longitude).",
      options: { columns: 2 },
      fields: [
        defineField({ name: "latitude", title: "Latitude", type: "number", validation: (rule) => rule.min(-90).max(90) }),
        defineField({ name: "longitude", title: "Longitude", type: "number", validation: (rule) => rule.min(-180).max(180) }),
      ],
    }),
    defineField({
      name: "openingHours",
      title: "Opening hours",
      type: "array",
      group: "hours",
      description: "One line per day, Monday to Sunday. Times are 24-hour, e.g. 09:30 and 20:00.",
      validation: (rule) => [
        rule.required().length(7).error("Please keep exactly 7 days (Monday to Sunday)"),
        rule.custom((days: { day?: string }[] | undefined) => {
          const set = new Set((days ?? []).map((d) => d.day));
          return WEEKDAYS.every((d) => set.has(d)) ? true : "Each day from Monday to Sunday must appear once";
        }),
      ],
      of: [
        defineArrayMember({
          type: "object",
          name: "dayHours",
          fields: [
            defineField({
              name: "day",
              title: "Day",
              type: "string",
              options: { list: WEEKDAYS },
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "closed", title: "Closed all day", type: "boolean", initialValue: false }),
            defineField({
              name: "open",
              title: "Opens at",
              type: "string",
              hidden: ({ parent }) => Boolean(parent?.closed),
              validation: (rule) =>
                timeValidation(rule).custom((value, context) =>
                  (context.parent as { closed?: boolean })?.closed || value ? true : "Please add an opening time",
                ),
            }),
            defineField({
              name: "close",
              title: "Closes at",
              type: "string",
              hidden: ({ parent }) => Boolean(parent?.closed),
              validation: (rule) =>
                timeValidation(rule).custom((value, context) => {
                  const p = context.parent as { closed?: boolean; open?: string };
                  if (p?.closed) return true;
                  if (!value) return "Please add a closing time";
                  return !p?.open || value > p.open ? true : "Closing time must be after opening time";
                }),
            }),
            defineField({
              name: "byAppointment",
              title: "By appointment only",
              type: "boolean",
              initialValue: false,
              hidden: ({ parent }) => Boolean(parent?.closed),
              description: "Adds “(by appointment)” after the time.",
            }),
          ],
          preview: {
            select: { day: "day", open: "open", close: "close", closed: "closed", appt: "byAppointment" },
            prepare: ({ day, open, close, closed, appt }) => ({
              title: day,
              subtitle: closed ? "Closed" : `${open ?? "?"} – ${close ?? "?"}${appt ? " (by appointment)" : ""}`,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "timeSlots",
      title: "Booking time slots",
      type: "array",
      group: "booking",
      description: "The times of day patients can choose in the booking form. " + CONFIRM_NOTE,
      validation: (rule) => rule.min(1).max(4),
      of: [
        defineArrayMember({
          type: "object",
          name: "timeSlot",
          fields: [
            defineField({ name: "label", title: "Name", type: "string", description: "e.g. Morning", validation: (rule) => rule.required().max(16) }),
            defineField({ name: "start", title: "Starts at", type: "string", validation: (rule) => timeValidation(rule).required() }),
            defineField({
              name: "end",
              title: "Ends at",
              type: "string",
              validation: (rule) =>
                timeValidation(rule)
                  .required()
                  .custom((value, context) => {
                    const start = (context.parent as { start?: string })?.start;
                    return !value || !start || value > start ? true : "End time must be after the start time";
                  }),
            }),
            defineField({
              name: "days",
              title: "Available on",
              type: "array",
              of: [{ type: "string" }],
              options: { list: WEEKDAYS, layout: "grid" },
              description: "Tick the days this time slot can be booked.",
              validation: (rule) => rule.min(1).error("Tick at least one day"),
            }),
          ],
          preview: {
            select: { label: "label", start: "start", end: "end", days: "days" },
            prepare: ({ label, start, end, days }) => ({
              title: `${label ?? "Slot"} (${start ?? "?"}–${end ?? "?"})`,
              subtitle: Array.isArray(days) ? days.map((d: string) => d.slice(0, 3)).join(", ") : "",
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "googleRating",
      title: "Google rating",
      type: "number",
      group: "online",
      description: "Your star rating on Google, e.g. 5.0 or 4.9.",
      validation: (rule) => rule.required().min(1).max(5).precision(1),
    }),
    defineField({
      name: "googleReviewCount",
      title: "Number of Google reviews",
      type: "number",
      group: "online",
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "reviewsLink",
      title: "Google reviews link",
      type: "url",
      group: "online",
      description: "Opens when visitors tap “Read reviews on Google”. " + CONFIRM_NOTE,
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "object",
      group: "online",
      description: "Leave a link empty to hide that icon. " + CONFIRM_NOTE,
      fields: [
        defineField({ name: "instagram", title: "Instagram (clinic)", type: "url" }),
        defineField({
          name: "doctorInstagram",
          title: "Instagram (doctor)",
          type: "url",
          description: "The doctor's own Instagram. Shown next to the clinic's in the footer.",
        }),
        defineField({ name: "facebook", title: "Facebook", type: "url" }),
        defineField({ name: "youtube", title: "YouTube", type: "url" }),
        defineField({ name: "googleProfile", title: "Google business profile", type: "url" }),
        defineField({
          name: "justdial",
          title: "Justdial listing",
          type: "url",
          description: "Not shown as an icon; only tells Google this listing belongs to the clinic.",
        }),
      ],
    }),
    defineField({
      name: "footerCredit",
      title: "Footer credit",
      type: "object",
      group: "footer",
      description: "Small “Website by …” line at the bottom of the page. Leave the link empty to show it as plain text.",
      fields: [
        defineField({ name: "text", title: "Text", type: "string", validation: (rule) => rule.max(60) }),
        defineField({ name: "url", title: "Link", type: "url" }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Clinic settings" }) },
});

/* ------------------------------------------------------------------ */
/* SEO and sharing                                                     */
/* ------------------------------------------------------------------ */
export const seoSettings = defineType({
  name: "seoSettings",
  title: "SEO and sharing",
  type: "document",
  icon: Search,
  fields: [
    defineField({
      name: "title",
      title: "Site title",
      type: "string",
      description: "Shown in the browser tab, on Google and in WhatsApp link previews. Best under 70 characters.",
      validation: (rule) => [rule.required(), rule.max(90).warning("Long titles get cut off on Google (aim for under 70 characters)")],
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description: "One or two sentences shown under the title on Google and in link previews. Best under 160 characters.",
      validation: (rule) => [rule.required(), rule.max(200).warning("Google shows about 160 characters")],
    }),
    defineField({
      name: "siteUrl",
      title: "Website address",
      type: "url",
      description: "The live website address, e.g. https://dent-0-care.com. Used for links in Google results, the sitemap and sharing.",
      validation: (rule) => rule.required(),
    }),
    imageField({
      name: "ogImage",
      title: "Share image",
      description: "Shown when the website link is shared on WhatsApp, Facebook or X. Use exactly 1200 × 630 pixels, under 300 KB.",
    }),
  ],
  preview: { prepare: () => ({ title: "SEO and sharing" }) },
});

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export const hero = defineType({
  name: "hero",
  title: "Hero",
  type: "document",
  icon: Sparkles,
  fields: [
    defineField({
      name: "badge",
      title: "Label pill text",
      type: "string",
      description: "Small label above the headline, e.g. “Gentle dentistry in Sribhumi”.",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({ name: "headlineLine1", title: "Headline line 1", type: "string", validation: (rule) => rule.required().max(30) }),
    defineField({ name: "headlineLine2", title: "Headline line 2", type: "string", validation: (rule) => rule.required().max(30) }),
    accentWordField(["headlineLine1", "headlineLine2"]),
    paragraphField("paragraph", "Paragraph", 200),
    imageField({ name: "image", title: "Hero photo" }),
    defineField({
      name: "trustText",
      title: "Trust row text",
      type: "string",
      description: "Text after the rating next to the patient photos, e.g. “from 35 Google reviews”.",
      validation: (rule) => rule.required().max(50),
    }),
  ],
  preview: { prepare: () => ({ title: "Hero" }) },
});

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */
const STAT_ICONS = [
  { title: "Calendar", value: "calendar" },
  { title: "Smile", value: "smile" },
  { title: "Star", value: "star" },
  { title: "Stethoscope", value: "stethoscope" },
  { title: "Tooth", value: "tooth" },
  { title: "Shield", value: "shield" },
  { title: "Award", value: "award" },
  { title: "People", value: "users" },
];

export const stats = defineType({
  name: "stats",
  title: "Stats",
  type: "document",
  icon: BarChart3,
  fields: [
    defineField({
      name: "items",
      title: "Numbers",
      type: "array",
      description: "The 4 numbers below the hero. " + CONFIRM_NOTE,
      validation: (rule) => rule.required().length(4).error("Please keep exactly 4 numbers"),
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({ name: "value", title: "Number", type: "number", validation: (rule) => rule.required().min(0) }),
            defineField({ name: "suffix", title: "After the number", type: "string", description: "e.g. “+”. Leave empty for nothing.", validation: (rule) => rule.max(3) }),
            defineField({
              name: "decimals",
              title: "Decimal places",
              type: "number",
              initialValue: 0,
              description: "1 shows 5 as “5.0” (use for ratings).",
              options: { list: [0, 1, 2] },
            }),
            defineField({ name: "showStar", title: "Show a star after the number", type: "boolean", initialValue: false }),
            defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required().max(30) }),
            defineField({ name: "icon", title: "Icon", type: "string", options: { list: STAT_ICONS }, validation: (rule) => rule.required() }),
          ],
          preview: {
            select: { value: "value", suffix: "suffix", decimals: "decimals", label: "label" },
            prepare: ({ value, suffix, decimals, label }) => ({
              title: `${typeof value === "number" ? value.toFixed(decimals ?? 0) : "?"}${suffix ?? ""}`,
              subtitle: label,
            }),
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Stats" }) },
});

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */
export const about = defineType({
  name: "about",
  title: "About",
  type: "document",
  icon: Info,
  fields: [
    eyebrowField(),
    headingField(),
    accentWordField(),
    paragraphField("paragraph", "Paragraph", 400),
    defineField({
      name: "points",
      title: "Checklist points",
      type: "array",
      of: [{ type: "string", validation: (rule) => rule.max(60) }],
      validation: (rule) => rule.required().length(3).error("Please keep exactly 3 points"),
    }),
    imageField({ name: "mainImage", title: "Main photo" }),
    imageField({ name: "smallImage", title: "Small photo", description: "The smaller photo overlapping the main one." }),
  ],
  preview: { prepare: () => ({ title: "About" }) },
});

/* ------------------------------------------------------------------ */
/* Doctor                                                              */
/* ------------------------------------------------------------------ */
export const doctor = defineType({
  name: "doctor",
  title: "Doctor",
  type: "document",
  icon: Stethoscope,
  fields: [
    defineField({ name: "name", title: "Full name", type: "string", validation: (rule) => rule.required().max(60) }),
    defineField({
      name: "shortName",
      title: "Short name",
      type: "string",
      description: "Used on buttons and in WhatsApp messages, e.g. “Dr. Majumder”.",
      validation: (rule) => rule.required().max(30),
    }),
    defineField({ name: "title", title: "Job title", type: "string", description: "e.g. Founder & Dental Surgeon", validation: (rule) => rule.required().max(50) }),
    defineField({
      name: "qualifications",
      title: "Qualifications",
      type: "array",
      of: [{ type: "string" }],
      description: "One per line, e.g. BDS, MDS (Orthodontics). " + CONFIRM_NOTE,
      validation: (rule) => rule.min(1),
    }),
    defineField({ name: "college", title: "College", type: "string", description: "Leave empty to hide the college line. " + CONFIRM_NOTE }),
    defineField({ name: "experienceYears", title: "Years of experience", type: "number", description: CONFIRM_NOTE, validation: (rule) => rule.required().integer().min(0).max(70) }),
    defineField({ name: "languages", title: "Languages spoken", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({ name: "quote", title: "Quote", type: "text", rows: 2, description: "A short sentence in the doctor's own words.", validation: (rule) => rule.max(180) }),
    defineField({ name: "bio", title: "Short bio", type: "text", rows: 4, validation: (rule) => rule.required().max(400) }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      validation: (rule) => rule.max(3),
      of: [
        defineArrayMember({
          type: "object",
          name: "highlight",
          fields: [
            defineField({
              name: "icon",
              title: "Icon",
              type: "string",
              options: {
                list: [
                  { title: "Caring hands", value: "heart-handshake" },
                  { title: "Speech bubble", value: "message-circle" },
                  { title: "Shield with tick", value: "shield-check" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "text", title: "Text", type: "string", validation: (rule) => rule.required().max(40) }),
          ],
          preview: { select: { title: "text", subtitle: "icon" } },
        }),
      ],
    }),
    imageField({ name: "photo", title: "Photo", description: "Portrait photo for the Doctor section. If missing, the initials are shown instead." }),
    imageField({
      name: "avatar",
      title: "Small avatar photo",
      required: false,
      description: "Optional small round photo (used in About and the FAQ contact card). If empty, the main photo is used.",
    }),
  ],
  preview: { select: { title: "name", subtitle: "title", media: "photo" } },
});

/* ------------------------------------------------------------------ */
/* Process                                                             */
/* ------------------------------------------------------------------ */
export const process = defineType({
  name: "process",
  title: "Process",
  type: "document",
  icon: ListOrdered,
  fields: [
    eyebrowField(),
    headingField(),
    accentWordField(),
    paragraphField("paragraph", "Paragraph", 240),
    defineField({
      name: "steps",
      title: "Steps",
      type: "array",
      validation: (rule) => rule.min(2).max(5),
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            defineField({
              name: "icon",
              title: "Icon",
              type: "string",
              options: {
                list: [
                  { title: "Calendar with tick", value: "calendar-check" },
                  { title: "Face scan", value: "scan-face" },
                  { title: "Clipboard list", value: "clipboard-list" },
                  { title: "Heart pulse", value: "heart-pulse" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required().max(30) }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2, validation: (rule) => rule.required().max(120) }),
          ],
          preview: { select: { title: "title", subtitle: "description" } },
        }),
      ],
    }),
    defineField({
      name: "stripText",
      title: "Dark strip text",
      type: "string",
      description: "The short line in the dark strip below the steps.",
      validation: (rule) => rule.max(80),
    }),
  ],
  preview: { prepare: () => ({ title: "Process" }) },
});
