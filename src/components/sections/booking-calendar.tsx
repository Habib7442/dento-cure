"use client";

import { startOfToday } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

/**
 * Calendar for the date field. It only renders once the picker is opened (in the browser),
 * so reading "today" here never happens during server prerendering.
 * Past days and the clinic's closed weekdays are disabled.
 */
export default function DateCalendar({
  selected,
  onSelect,
  closedDays,
}: {
  selected?: Date;
  onSelect: (d: Date | undefined) => void;
  closedDays: number[];
}) {
  const today = startOfToday();
  return (
    <Calendar
      mode="single"
      selected={selected}
      onSelect={onSelect}
      disabled={[{ before: today }, { dayOfWeek: closedDays }]}
      startMonth={today}
      defaultMonth={selected ?? today}
      weekStartsOn={1}
      className="[--cell-size:--spacing(10)]"
    />
  );
}
