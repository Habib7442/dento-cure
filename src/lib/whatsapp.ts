/** WhatsApp chat link to the clinic with a pre-filled message. */
export function whatsappUrl(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
