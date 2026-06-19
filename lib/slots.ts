import {
  BUSINESS_HOURS,
  SLOT_INTERVAL_MINUTES,
  minutesToLabel,
} from "./businessHours";

export type Interval = { start: Date; end: Date };

export type Slot = {
  startISO: string;
  endISO: string;
  label: string;
};

/**
 * Build a clinic-local Date from a YYYY-MM-DD string and minutes-from-midnight.
 * Uses the server's local timezone consistently for storage and comparison.
 */
export function dateAtMinutes(dateStr: string, minutes: number): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

/** Two intervals overlap if each starts before the other ends. */
export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Generate all bookable slots for a given date and service duration,
 * excluding any that collide with existing (busy) intervals or have
 * already passed. `busy` should contain only the relevant dentist's
 * active appointments.
 */
export function generateSlots(
  dateStr: string,
  durationMinutes: number,
  busy: Interval[],
  now: Date = new Date(),
): Slot[] {
  const [year, month, day] = dateStr.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  const hours = BUSINESS_HOURS[weekday];
  if (!hours) return [];

  const slots: Slot[] = [];

  for (
    let start = hours.open;
    start + durationMinutes <= hours.close;
    start += SLOT_INTERVAL_MINUTES
  ) {
    const startDate = dateAtMinutes(dateStr, start);
    const endDate = dateAtMinutes(dateStr, start + durationMinutes);

    // Skip slots that start in the past.
    if (startDate <= now) continue;

    const candidate: Interval = { start: startDate, end: endDate };
    const isBusy = busy.some((b) => overlaps(candidate, b));
    if (isBusy) continue;

    slots.push({
      startISO: startDate.toISOString(),
      endISO: endDate.toISOString(),
      label: minutesToLabel(start),
    });
  }

  return slots;
}
