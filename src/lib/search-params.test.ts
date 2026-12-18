import { describe, expect, it } from 'vitest';
import { parseFilters, toApiQuery, toSearchQuery } from './search-params';

const now = new Date('2026-12-17T08:00:00Z');
const today = '2026-12-17';

describe('car search params', () => {
  it('falls back to defaults for an empty URL', () => {
    const filters = parseFilters(new URLSearchParams(), today, now);
    expect(filters).toMatchObject({
      location: 'DXB_T3',
      pickupDate: '2026-12-18',
      returnDate: '2026-12-21',
      sort: 'recommended',
      page: 1,
      category: null,
    });
  });

  it('round-trips through the URL', () => {
    const query = {
      location: 'MARINA',
      pickupDate: '2026-12-24',
      pickupTime: '09:30',
      returnDate: '2026-12-28',
      returnTime: '18:00',
      category: 'suv',
      seats: '7',
      sort: 'price_asc',
      page: '2',
    };
    const filters = parseFilters(new URLSearchParams(query), today, now);
    expect(toSearchQuery(filters)).toEqual(query);
  });

  it('repairs invalid or inverted values', () => {
    const filters = parseFilters(
      {
        location: 'MOON_BASE',
        pickupDate: '2026-12-20',
        returnDate: '2026-12-19',
        pickupTime: '10:15',
        category: 'tank',
        seats: '99',
        page: '-3',
      },
      today,
      now,
    );
    expect(filters.location).toBe('DXB_T3');
    expect(filters.returnDate).toBe('2026-12-23');
    expect(filters.pickupTime).toBe('10:00');
    expect(filters.category).toBeNull();
    expect(filters.seats).toBeNull();
    expect(filters.page).toBe(1);
  });

  it('never searches in the past', () => {
    const filters = parseFilters({ pickupDate: '2026-12-01' }, today, now);
    expect(filters.pickupDate).toBe('2026-12-18');
  });

  it('builds API instants in Dubai time', () => {
    const filters = parseFilters({ pickupDate: '2026-12-24', pickupTime: '09:30' }, today, now);
    expect(toApiQuery(filters)).toMatchObject({
      pickupLocation: 'DXB_T3',
      pickupAt: '2026-12-24T09:30:00+04:00',
      returnAt: '2026-12-27T10:00:00+04:00',
    });
  });
});
