import { defineField, type StringRule, type ValidationContext } from "sanity";

/** Shared field builders, so every image and heading behaves the same way. */

export const ALT_DESCRIPTION = "Describe the photo for blind visitors and Google, e.g. “Dentist explaining an X-ray to a smiling patient”.";
export const CONFIRM_NOTE = "Confirm with the doctor before launch.";

type ImageFieldOptions = {
  name: string;
  title: string;
  description?: string;
  required?: boolean;
  group?: string;
  hidden?: boolean;
};

/** Image with hotspot (choose the important part of the photo) and a required alt text. */
export function imageField({ name, title, description, required = true, group, hidden }: ImageFieldOptions) {
  return defineField({
    name,
    title,
    type: "image",
    group,
    hidden,
    description: description ?? "Click “Edit” on the image to choose the most important area (it stays visible when the photo is cropped).",
    options: { hotspot: true },
    validation: required
      ? (rule) =>
          rule
            .custom((value: { asset?: { _ref?: string } } | undefined) => (value?.asset?._ref ? true : "Please add a photo"))
            .error()
      : undefined,
    fields: [
      defineField({
        name: "alt",
        title: "Photo description (alt text)",
        type: "string",
        description: ALT_DESCRIPTION,
        validation: (rule) =>
          rule.custom((alt, context) => {
            const parent = context.parent as { asset?: unknown } | undefined;
            if (parent?.asset && !alt?.trim()) return "Please describe the photo";
            if (alt && alt.length > 160) return "Please keep this under 160 characters";
            return true;
          }),
      }),
    ],
  });
}

/** True when `word` appears in `text` (case and extra spaces ignored). */
export function containsWord(text: string | undefined, word: string) {
  const clean = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  return clean(text ?? "").includes(clean(word));
}

/** Accent word that must appear in the heading field(s) of the same document. */
export function accentWordField(headingFields: string[] = ["heading"], group?: string) {
  return defineField({
    name: "accentWord",
    title: "Accent word",
    type: "string",
    group,
    description: "One word from the heading, shown in the italic accent font. Copy it exactly as it appears in the heading.",
    validation: (rule: StringRule) =>
      rule.custom((word: string | undefined, context: ValidationContext) => {
        if (!word?.trim()) return true;
        const doc = context.document as Record<string, string | undefined> | undefined;
        const heading = headingFields.map((f) => doc?.[f] ?? "").join(" ");
        return containsWord(heading, word) ? true : "This word must appear in the heading";
      }),
  });
}

/** Heading text. A new line (Enter) chooses where the heading breaks on large screens. */
export function headingField(name = "heading", title = "Heading", max = 80, group?: string) {
  return defineField({
    name,
    title,
    type: "text",
    rows: 2,
    group,
    description: "Press Enter to choose where the line breaks on large screens (optional).",
    validation: (rule) => rule.required().max(max).error(`Please write a heading (up to ${max} characters)`),
  });
}

export function eyebrowField(group?: string) {
  return defineField({
    name: "eyebrow",
    title: "Small label above the heading",
    type: "string",
    group,
    description: "A few words in small capitals, e.g. “Our treatments”.",
    validation: (rule) => rule.required().max(40),
  });
}

export function paragraphField(name = "paragraph", title = "Paragraph", max = 320, required = true, group?: string) {
  return defineField({
    name,
    title,
    type: "text",
    rows: 3,
    group,
    validation: (rule) => (required ? rule.required().max(max) : rule.max(max)),
  });
}

/** Standard text block used by the small section singletons. */
export function sectionTextFields({ paragraphRequired = true } = {}) {
  return [eyebrowField(), headingField(), accentWordField(), paragraphField("paragraph", "Paragraph", 320, paragraphRequired)];
}

/** 10-digit Indian mobile number, written with or without +91 and spaces. */
export function phoneValidation(rule: StringRule) {
  return rule.required().custom((value: string | undefined) => {
    if (!value) return true;
    const digits = value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    return /^\d{10}$/.test(digits) ? true : "Please enter a 10-digit mobile number, e.g. +91 80786 63695";
  });
}

/** "HH:MM" 24-hour time. */
export function timeValidation(rule: StringRule) {
  return rule.custom((value: string | undefined) => {
    if (!value) return true;
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? true : "Use 24-hour time, e.g. 09:30 or 20:00";
  });
}

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
