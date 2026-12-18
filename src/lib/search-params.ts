// The car search lives in the URL, so results are shareable and the back button works.
import type { Category } from './api/types';
import { addDays, daysBetween, defaultTrip, isIsoDate, isTime, toApiDateTime } from './dubai-time';

export const CATEGORIES = ['economy', 'compact', 'suv', 'luxury', 'sports', 'van'] as const;
export const SORTS = ['recommended', 'price_asc', 'price_desc', 'rating'] as const;
export const LOCATION_CODES = [
  'DXB_T1',
  'DXB_T3',
  'MARINA',
  'DOWNTOWN',
  'BUSINESS_BAY',
  'SHJ_AIRPORT',
] as const;

export type Sort = (typeof SORTS)[number];

export interface CarFilters {
  location: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  category: Category | null;
  transmission: 'automatic' | 'manual' | null;
  seats: number | null;
  q: string;
  sort: Sort;
  page: number;
}

type Params = URLSearchParams | Record<string, string | string[] | undefined>;

function reader(params: Params) {
  return (key: string): string | null => {
    if (params instanceof URLSearchParams) return params.get(key);
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  };
}

const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null =>
  value !== null && (options as readonly string[]).includes(value) ? (value as T) : null;

/** Reads filters from the URL, falling back to sensible defaults for anything invalid. */
export function parseFilters(params: Params, today: string, now: Date = new Date()): CarFilters {
  const get = reader(params);
  const trip = defaultTrip(now);

  let pickupDate = get('pickupDate');
  if (!isIsoDate(pickupDate) || pickupDate < today) pickupDate = trip.pickupDate;
  let returnDate = get('returnDate');
  if (!isIsoDate(returnDate) || daysBetween(pickupDate, returnDate) < 1) {
    returnDate = addDays(pickupDate, 3);
  }
  const seats = Number(get('seats'));
  const page = Number(get('page'));

  return {
    location: oneOf(LOCATION_CODES, get('location')) ?? 'DXB_T3',
    pickupDate,
    pickupTime: isTime(get('pickupTime')) ? get('pickupTime')! : trip.pickupTime,
    returnDate,
    returnTime: isTime(get('returnTime')) ? get('returnTime')! : trip.returnTime,
    category: oneOf(CATEGORIES, get('category')),
    transmission: oneOf(['automatic', 'manual'] as const, get('transmission')),
    seats: Number.isInteger(seats) && seats >= 2 && seats <= 12 ? seats : null,
    q: (get('q') ?? '').slice(0, 60),
    sort: oneOf(SORTS, get('sort')) ?? 'recommended',
    page: Number.isInteger(page) && page > 1 ? Math.min(page, 500) : 1,
  };
}

/** URL query for the filters; defaults are left out to keep links short. */
export function toSearchQuery(filters: CarFilters): Record<string, string> {
  const query: Record<string, string> = {
    location: filters.location,
    pickupDate: filters.pickupDate,
    pickupTime: filters.pickupTime,
    returnDate: filters.returnDate,
    returnTime: filters.returnTime,
  };
  if (filters.category) query.category = filters.category;
  if (filters.transmission) query.transmission = filters.transmission;
  if (filters.seats) query.seats = String(filters.seats);
  if (filters.q) query.q = filters.q;
  if (filters.sort !== 'recommended') query.sort = filters.sort;
  if (filters.page > 1) query.page = String(filters.page);
  return query;
}

/** Query parameters for GET /api/cars. */
export function toApiQuery(filters: CarFilters, pageSize = 12) {
  return {
    pickupLocation: filters.location,
    pickupAt: toApiDateTime(filters.pickupDate, filters.pickupTime),
    returnAt: toApiDateTime(filters.returnDate, filters.returnTime),
    category: filters.category,
    transmission: filters.transmission,
    seats: filters.seats,
    q: filters.q || null,
    sort: filters.sort,
    page: filters.page,
    pageSize,
  };
}
