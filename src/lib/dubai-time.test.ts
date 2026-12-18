import { describe, expect, it } from 'vitest';
import {
  addDays,
  dateRange,
  daysBetween,
  defaultTrip,
  isIsoDate,
  isTime,
  toApiDateTime,
  toDubai,
} from './dubai-time';

describe('dubai time', () => {
  it('shifts instants to UTC+4', () => {
    expect(toDubai('2026-12-17T20:30:00Z')).toEqual({ date: '2026-12-18', time: '00:30' });
  });

  it('builds API instants with the fixed offset', () => {
    expect(toApiDateTime('2026-12-20', '10:00')).toBe('2026-12-20T10:00:00+04:00');
  });

  it('does calendar arithmetic across month ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(dateRange('2026-12-30', '2027-01-01')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
    ]);
  });

  it('defaults to tomorrow 10:00 for three days', () => {
    const trip = defaultTrip(new Date('2026-12-17T21:00:00Z')); // already the 18th in Dubai
    expect(trip).toEqual({
      pickupDate: '2026-12-19',
      pickupTime: '10:00',
      returnDate: '2026-12-22',
      returnTime: '10:00',
    });
  });

  it('validates inputs', () => {
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-02-28')).toBe(true);
    expect(isIsoDate('20261220')).toBe(false);
    expect(isTime('10:30')).toBe(true);
    expect(isTime('10:15')).toBe(false);
  });
});
