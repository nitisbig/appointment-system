// Clinic operating hours. Times are minutes from midnight in clinic-local time.
// day index: 0 = Sunday ... 6 = Saturday
export type DayHours = { open: number; close: number } | null;

const h = (hour: number, minute = 0) => hour * 60 + minute;

export const BUSINESS_HOURS: Record<number, DayHours> = {
  0: null, // Sunday - closed
  1: { open: h(9), close: h(17) }, // Monday
  2: { open: h(9), close: h(17) }, // Tuesday
  3: { open: h(9), close: h(17) }, // Wednesday
  4: { open: h(9), close: h(19) }, // Thursday (late)
  5: { open: h(9), close: h(17) }, // Friday
  6: { open: h(9), close: h(13) }, // Saturday (half day)
};

// Granularity at which bookable slots start, in minutes.
export const SLOT_INTERVAL_MINUTES = 30;

// How far ahead patients may book.
export const BOOKING_WINDOW_DAYS = 30;

export function minutesToLabel(totalMinutes: number): string {
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute.toString().padStart(2, "0")} ${period}`;
}
