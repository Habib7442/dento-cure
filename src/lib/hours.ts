import { site } from "@/content/site";

/**
 * Opening hours helpers. Everything reads from `site.openingHours` (the single source of truth):
 * footer, booking info card, booking calendar, time slots and the Google schema.
 */

const { openingHours } = site;
type Day = (typeof openingHours.days)[number];
type Slot = (typeof site.booking.form.timeSlots)[number];

/** JavaScript weekday numbers (Date.getDay(): 0 = Sunday) */
const WEEKDAY: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/** "09:00" -> minutes since midnight */
function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** "09:00" -> "9:00 AM", "20:00" -> "8:00 PM" */
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

/** "09:00" -> "9", "16:00" -> "4", "16:30" -> "4:30" (short, for the time chips) */
function shortTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour12}:${String(m).padStart(2, "0")}` : String(hour12);
}

function dayText(d: Day) {
  if (d.closed) return openingHours.closedLabel;
  const time = `${formatTime(d.open)} – ${formatTime(d.close)}`;
  return d.byAppointment ? `${time} (${openingHours.byAppointmentLabel})` : time;
}

/**
 * Display lines, with consecutive days that share the same hours grouped:
 * [{ days: "Monday – Saturday", time: "9:00 AM – 8:00 PM" }, { days: "Sunday", time: "10:00 AM – 1:00 PM (by appointment)" }]
 */
export function hoursLines() {
  const groups: { first: string; last: string; time: string }[] = [];
  for (const d of openingHours.days) {
    const time = dayText(d);
    const prev = groups.at(-1);
    if (prev && prev.time === time) prev.last = d.day;
    else groups.push({ first: d.day, last: d.day, time });
  }
  return groups.map((g) => ({ days: g.first === g.last ? g.first : `${g.first} – ${g.last}`, time: g.time }));
}

/** For the schema.org OpeningHoursSpecification (open days only, grouped by identical times) */
export function hoursSchema() {
  const groups: { days: string[]; opens: string; closes: string }[] = [];
  for (const d of openingHours.days) {
    if (d.closed) continue;
    const match = groups.find((g) => g.opens === d.open && g.closes === d.close);
    if (match) match.days.push(d.day);
    else groups.push({ days: [d.day], opens: d.open, closes: d.close });
  }
  return groups;
}

/** Weekday numbers (0 = Sunday) the clinic is closed — for disabling calendar days */
export function closedWeekdays() {
  return Object.entries(WEEKDAY).flatMap(([name, n]) => {
    const d = openingHours.days.find((x) => x.day === name);
    return !d || d.closed ? [n] : [];
  });
}

function hoursFor(date: Date) {
  const name = Object.keys(WEEKDAY).find((k) => WEEKDAY[k] === date.getDay());
  const d = openingHours.days.find((x) => x.day === name);
  return d && !d.closed ? d : null;
}

/**
 * Is a time slot offered on this date? A slot counts as open when at least half of it
 * falls inside that day's opening hours (e.g. Sunday 10:00–13:00 → only "Morning").
 * Without a date, every slot is shown as available.
 */
export function isSlotAvailable(slot: Slot, date?: Date) {
  if (!date) return true;
  const d = hoursFor(date);
  if (!d) return false;
  const start = toMinutes(slot.start);
  const end = toMinutes(slot.end);
  const overlap = Math.min(end, toMinutes(d.close)) - Math.max(start, toMinutes(d.open));
  return overlap >= (end - start) / 2;
}

/** "9–12", "12–4", "4–8" */
export function slotTime(slot: Slot) {
  return `${shortTime(slot.start)}–${shortTime(slot.end)}`;
}
