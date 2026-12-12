import { site } from "@/content/site";

/** WhatsApp chat link to the clinic with a pre-filled message. */
export function whatsappUrl(message: string) {
  return `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
