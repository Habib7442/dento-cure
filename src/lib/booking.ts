import { format } from "date-fns";
import type { SiteContent } from "@/lib/sanity/content";
import { slotTime } from "@/lib/hours";

/**
 * Booking submit logic, kept separate from the form UI.
 *
 * Today a booking is sent as a pre-filled WhatsApp message to the clinic.
 * To switch to email or a database later, change only `submitBooking` below
 * (e.g. POST to an API route) — the form stays the same.
 */

export type BookingRequest = {
  name: string;
  /** 10 digits, without +91 */
  phone: string;
  /** Service slug from Sanity, or the "general" option id */
  treatment: string;
  date: Date;
  /** Time slot id from Sanity (Clinic settings) */
  time: string;
  note?: string;
};

export type BookingResult = {
  ok: boolean;
  /** Link to reopen WhatsApp from the success screen */
  whatsappUrl: string;
};

/** The parts of the site content a booking needs (clinic, services, time slots, labels). */
type BookingContext = Pick<SiteContent, "contact" | "timeSlots" | "services" | "booking">;

export function treatmentTitle(id: string, ctx: BookingContext) {
  const general = ctx.booking?.form.generalOption;
  if (general && id === general.id) return general.title;
  return ctx.services?.items.find((s) => s.id === id)?.title ?? id;
}

export function timeSlotLabel(id: string, ctx: BookingContext) {
  const slot = ctx.timeSlots.find((t) => t.id === id);
  return slot ? `${slot.label} (${slotTime(slot)})` : id;
}

/** The WhatsApp message text (empty lines, like a missing note, are skipped). */
export function bookingMessage(req: BookingRequest, ctx: BookingContext) {
  const booking = ctx.booking!;
  const m = booking.message;
  const lines: [string, string | undefined][] = [
    [m.name, req.name.trim()],
    [m.phone, `${booking.form.phonePrefix} ${req.phone.slice(0, 5)} ${req.phone.slice(5)}`],
    [m.treatment, treatmentTitle(req.treatment, ctx)],
    [m.date, format(req.date, "EEE, d MMM yyyy")],
    [m.time, timeSlotLabel(req.time, ctx)],
    [m.note, req.note?.trim()],
  ];
  return [m.intro, "", ...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
}

export function bookingWhatsappUrl(req: BookingRequest, ctx: BookingContext) {
  return `https://wa.me/${ctx.contact.whatsappNumber}?text=${encodeURIComponent(bookingMessage(req, ctx))}`;
}

/**
 * Sends the booking. Call it directly from the click/submit handler:
 * WhatsApp is opened before any `await`, so browsers don't block it as a pop-up.
 */
export async function submitBooking(req: BookingRequest, ctx: BookingContext): Promise<BookingResult> {
  const whatsappUrl = bookingWhatsappUrl(req, ctx);
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  return { ok: true, whatsappUrl };
}
