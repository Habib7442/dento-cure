/**
 * Opening hours helpers. Everything reads from the opening hours and time slots in
 * Sanity → "Clinic settings": footer, booking info card, booking calendar, time chips
 * and the Google schema.
 */

export type OpeningDay =
  | { day: string; open: string; close: string; byAppointment?: boolean; closed: false }
  | { day: string; closed: true; open?: undefined; close?: undefined; byAppointment?: undefined };
export type OpeningHours = { closedLabel: string; byAppointmentLabel: string; days: OpeningDay[] };
export type TimeSlot = { id: string; label: string; start: string; end: string; days: string[] };

/** Weekday names in JavaScript order (Date.getDay(): 0 = Sunday) */
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "09:00" -> "9:00 AM", "20:00" -> "8:00 PM" */
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

/** "09:00" -> "9", "16:00" -> "4", "09:30" -> "9:30" (short, for the time chips) */
function shortTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour12}:${String(m).padStart(2, "0")}` : String(hour12);
}

function dayText(d: OpeningDay, hours: OpeningHours) {
  if (d.closed) return hours.closedLabel;
  const time = `${formatTime(d.open)} – ${formatTime(d.close)}`;
  return d.byAppointment ? `${time} (${hours.byAppointmentLabel})` : time;
}

/**
 * Display lines, with consecutive days that share the same hours grouped:
 * [{ days: "Monday – Saturday", time: "9:30 AM – 8:00 PM" }, { days: "Sunday", time: "Closed" }]
 */
export function hoursLines(hours: OpeningHours) {
  const groups: { first: string; last: string; time: string }[] = [];
  for (const d of hours.days) {
    const time = dayText(d, hours);
    const prev = groups.at(-1);
    if (prev && prev.time === time) prev.last = d.day;
    else groups.push({ first: d.day, last: d.day, time });
  }
  return groups.map((g) => ({ days: g.first === g.last ? g.first : `${g.first} – ${g.last}`, time: g.time }));
}

/** For the schema.org OpeningHoursSpecification (open days only, grouped by identical times) */
export function hoursSchema(hours: OpeningHours) {
  const groups: { days: string[]; opens: string; closes: string }[] = [];
  for (const d of hours.days) {
    if (d.closed) continue;
    const match = groups.find((g) => g.opens === d.open && g.closes === d.close);
    if (match) match.days.push(d.day);
    else groups.push({ days: [d.day], opens: d.open, closes: d.close });
  }
  return groups;
}

/** Weekday numbers (0 = Sunday) the clinic is closed — for disabling calendar days */
export function closedWeekdays(hours: OpeningHours) {
  return WEEKDAYS.flatMap((name, n) => {
    const d = hours.days.find((x) => x.day === name);
    return !d || d.closed ? [n] : [];
  });
}

/**
 * Can this time slot be booked on this date? Only on the days ticked for the slot
 * in the Studio, and never on a closed day. Without a date, every slot is shown as available.
 */
export function isSlotAvailable(slot: TimeSlot, date: Date | undefined, hours: OpeningHours) {
  if (!date) return true;
  const name = WEEKDAYS[date.getDay()];
  const day = hours.days.find((d) => d.day === name);
  return Boolean(day && !day.closed && slot.days.includes(name));
}

/** "9:30–12", "12–4", "4–8" */
export function slotTime(slot: TimeSlot) {
  return `${shortTime(slot.start)}–${shortTime(slot.end)}`;
}
