import { describe, expect, it } from 'vitest';
import { addMonths, monthGrid, nextSelection, rangeHasBlocked } from './calendar';

describe('calendar helpers', () => {
  it('builds Monday-first month grids', () => {
    const grid = monthGrid('2027-02'); // 1 Feb 2027 is a Monday
    expect(grid.cells[0]).toBe('2027-02-01');
    expect(grid.cells.filter(Boolean)).toHaveLength(28);
    const december = monthGrid('2026-12'); // 1 Dec 2026 is a Tuesday
    expect(december.cells.slice(0, 2)).toEqual([null, '2026-12-01']);
  });

  it('adds months across years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2027-01', -1)).toBe('2026-12');
  });

  it('detects booked days inside a range', () => {
    const blocked = new Set(['2026-12-24']);
    expect(rangeHasBlocked('2026-12-20', '2026-12-23', blocked)).toBe(false);
    expect(rangeHasBlocked('2026-12-20', '2026-12-24', blocked)).toBe(true);
  });

  it('selects a start, then an end, then starts over', () => {
    let selection = nextSelection({ start: '2026-12-20', end: '2026-12-23' }, '2026-12-25');
    expect(selection).toEqual({ start: '2026-12-25', end: null });
    selection = nextSelection(selection, '2026-12-28');
    expect(selection).toEqual({ start: '2026-12-25', end: '2026-12-28' });
    expect(nextSelection({ start: '2026-12-25', end: null }, '2026-12-22')).toEqual({
      start: '2026-12-22',
      end: null,
    });
  });
});
