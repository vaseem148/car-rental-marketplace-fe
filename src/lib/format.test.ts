import { describe, expect, it } from 'vitest';
import { formatAED, formatBps, formatCountdown, formatDate, humanize } from './format';

describe('formatAED', () => {
  it('drops decimals for whole dirhams and keeps them for fils', () => {
    expect(formatAED(25_000, 'en')).toMatch(/AED\s?250$/);
    expect(formatAED(12_345, 'en')).toMatch(/AED\s?123\.45$/);
  });

  it('uses Latin digits in Arabic too', () => {
    expect(formatAED(150_000, 'ar')).toContain('1,500');
  });
});

describe('formatBps', () => {
  it('turns basis points into percentages', () => {
    expect(formatBps(1250, 'en')).toBe('12.5%');
    expect(formatBps(-800, 'en', { signed: true })).toBe('-8%');
    expect(formatBps(800, 'en', { signed: true })).toBe('+8%');
  });
});

describe('formatDate', () => {
  it('renders instants in Dubai time', () => {
    // 20:30 UTC is 00:30 the next day in Dubai.
    expect(formatDate('2026-12-17T20:30:00Z', 'en', 'time')).toBe('00:30');
    expect(formatDate('2026-12-17T20:30:00Z', 'en', 'dateShort')).toBe('18 Dec');
  });

  it('treats bare dates as Dubai calendar dates', () => {
    expect(formatDate('2026-12-02', 'en', 'dateShort')).toBe('2 Dec');
  });
});

describe('small helpers', () => {
  it('formats the hold countdown', () => {
    expect(formatCountdown(754_000)).toBe('12:34');
    expect(formatCountdown(-5)).toBe('00:00');
  });

  it('humanizes codes', () => {
    expect(humanize('picked_up')).toBe('Picked up');
  });
});
