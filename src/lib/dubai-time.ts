// The UAE is UTC+4 all year (no daylight saving), so Dubai wall time is a fixed offset.
// Dates travel as 'YYYY-MM-DD' strings and times as 'HH:mm', always meaning Dubai time.

export const DUBAI_OFFSET = '+04:00';
const OFFSET_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (value: number) => String(value).padStart(2, '0');

/** The Dubai calendar date and time for an instant. */
export function toDubai(instant: Date | string | number): { date: string; time: string } {
  const shifted = new Date(new Date(instant).getTime() + OFFSET_MS);
  return {
    date: shifted.toISOString().slice(0, 10),
    time: `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`,
  };
}

export const dubaiToday = (now: Date = new Date()): string => toDubai(now).date;

export function addDays(date: string, days: number): string {
  const base = Date.parse(`${date}T00:00:00Z`);
  return new Date(base + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole calendar days from `from` to `to` (negative when `to` is earlier). */
export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

/** The API takes ISO 8601 instants; Dubai wall time gets the fixed +04:00 offset. */
export const toApiDateTime = (date: string, time: string): string =>
  `${date}T${time}:00${DUBAI_OFFSET}`;

/** A real calendar date in 'YYYY-MM-DD' form (rejects 2026-02-30). */
export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

export const isTime = (value: string | null | undefined): value is string =>
  !!value && /^([01]\d|2[0-3]):(00|30)$/.test(value);

/** Pickup and return slots every 30 minutes, 06:00 to 23:30. */
export const TIME_SLOTS: string[] = Array.from({ length: 36 }, (_, index) => {
  const minutes = 6 * 60 + index * 30;
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
});

/** Default trip: pick up tomorrow at 10:00, return three days later at 10:00. */
export function defaultTrip(now: Date = new Date()) {
  const pickupDate = addDays(dubaiToday(now), 1);
  return {
    pickupDate,
    pickupTime: '10:00',
    returnDate: addDays(pickupDate, 3),
    returnTime: '10:00',
  };
}

/** Every date from `start` to `end`, inclusive. */
export function dateRange(start: string, end: string): string[] {
  const length = daysBetween(start, end) + 1;
  return length > 0 ? Array.from({ length }, (_, index) => addDays(start, index)) : [];
}
