import { format } from "date-fns";
import { site } from "@/content/site";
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
  /** Service id from site.ts, or the "general" option id */
  treatment: string;
  date: Date;
  /** Time slot id from site.ts */
  time: string;
  note?: string;
};

export type BookingResult = {
  ok: boolean;
  /** Link to reopen WhatsApp from the success screen */
  whatsappUrl: string;
};

const { booking, services, contact } = site;

export function treatmentTitle(id: string) {
  if (id === booking.form.generalOption.id) return booking.form.generalOption.title;
  return services.items.find((s) => s.id === id)?.title ?? id;
}

export function timeSlotLabel(id: string) {
  const slot = booking.form.timeSlots.find((t) => t.id === id);
  return slot ? `${slot.label} (${slotTime(slot)})` : id;
}

/** The WhatsApp message text (empty lines, like a missing note, are skipped). */
export function bookingMessage(req: BookingRequest) {
  const m = booking.message;
  const lines: [string, string | undefined][] = [
    [m.name, req.name.trim()],
    [m.phone, `${booking.form.phonePrefix} ${req.phone.slice(0, 5)} ${req.phone.slice(5)}`],
    [m.treatment, treatmentTitle(req.treatment)],
    [m.date, format(req.date, "EEE, d MMM yyyy")],
    [m.time, timeSlotLabel(req.time)],
    [m.note, req.note?.trim()],
  ];
  return [m.intro, "", ...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
}

export function bookingWhatsappUrl(req: BookingRequest) {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(bookingMessage(req))}`;
}

/**
 * Sends the booking. Call it directly from the click/submit handler:
 * WhatsApp is opened before any `await`, so browsers don't block it as a pop-up.
 */
export async function submitBooking(req: BookingRequest): Promise<BookingResult> {
  const whatsappUrl = bookingWhatsappUrl(req);
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  return { ok: true, whatsappUrl };
}
