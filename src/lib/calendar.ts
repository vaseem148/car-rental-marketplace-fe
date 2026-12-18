// Pure helpers behind the availability calendar (kept apart from React so they are easy to test).
import { addDays, daysBetween } from './dubai-time';

export interface MonthGrid {
  month: string; // 'YYYY-MM'
  /** 'YYYY-MM-DD' for each day, or null for the padding before the 1st. */
  cells: (string | null)[];
}

/** Monday-first month grid. */
export function monthGrid(month: string): MonthGrid {
  const first = `${month}-01`;
  const weekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const next = addMonths(month, 1);
  const length = daysBetween(first, `${next}-01`);
  const cells: (string | null)[] = Array.from({ length: weekday }, () => null);
  for (let day = 0; day < length; day += 1) cells.push(addDays(first, day));
  return { month, cells };
}

export function addMonths(month: string, count: number): string {
  const [year, index] = month.split('-').map(Number) as [number, number];
  const total = year * 12 + (index - 1) + count;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

/** True when any fully booked date falls inside the rental (pickup day through return day). */
export function rangeHasBlocked(start: string, end: string, blocked: ReadonlySet<string>): boolean {
  for (let day = start; day <= end; day = addDays(day, 1)) {
    if (blocked.has(day)) return true;
  }
  return false;
}

/** The next selection after tapping `day`: start a new range, or close the open one. */
export function nextSelection(
  current: { start: string; end: string | null },
  day: string,
): { start: string; end: string | null } {
  if (current.end !== null || day <= current.start) return { start: day, end: null };
  return { start: current.start, end: day };
}
