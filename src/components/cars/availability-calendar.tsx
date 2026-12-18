'use client';

import { ChevronLeftIcon, ChevronRightIcon, ZapIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { addMonths, monthGrid, nextSelection, rangeHasBlocked } from '@/lib/calendar';
import { addDays, dubaiToday } from '@/lib/dubai-time';
import { formatDate, formatNumber } from '@/lib/format';
import { useAvailability } from '@/lib/queries/catalog';
import { cn } from '@/lib/utils';

const WEEKDAYS = [
  '2027-02-01',
  '2027-02-02',
  '2027-02-03',
  '2027-02-04',
  '2027-02-05',
  '2027-02-06',
  '2027-02-07',
];

/**
 * Two months of availability with the daily rate on each day. Booked days are disabled;
 * days with a booking for part of the day are striped. Tapping picks pickup, then return.
 */
export function AvailabilityCalendar({
  carId,
  start,
  end,
  onChange,
}: {
  carId: number;
  start: string;
  /** null while the customer has picked a pickup day but not yet a return day. */
  end: string | null;
  onChange: (start: string, end: string | null) => void;
}) {
  const t = useTranslations('car');
  const locale = useLocale();
  const today = dubaiToday();
  const firstMonth = today.slice(0, 7);
  const [month, setMonth] = useState(() =>
    start.slice(0, 7) > firstMonth ? start.slice(0, 7) : firstMonth,
  );
  const selection = { start, end };
  const [blockedHint, setBlockedHint] = useState(false);

  const months = [month, addMonths(month, 1)];
  const rangeStart = `${month}-01`;
  const rangeEnd = addDays(`${addMonths(month, 2)}-01`, -1);
  const { data, isPending } = useAvailability(carId, rangeStart, rangeEnd);

  const booked = useMemo(() => new Set(data?.fullyBookedDates ?? []), [data]);
  const partial = useMemo(() => new Set(data?.partiallyBookedDates ?? []), [data]);
  const rates = useMemo(
    () => new Map((data?.dayRates ?? []).map((rate) => [rate.date, rate])),
    [data],
  );

  const pick = (day: string) => {
    const next = nextSelection(selection, day);
    if (next.end && rangeHasBlocked(next.start, next.end, booked)) {
      setBlockedHint(true);
      onChange(day, null);
      return;
    }
    setBlockedHint(false);
    onChange(next.start, next.end);
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {blockedHint ? (
            <span className="text-destructive">{t('rangeBlocked')}</span>
          ) : selection.end ? (
            t('pickStart')
          ) : (
            t('pickEnd')
          )}
        </p>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="previous month"
            disabled={month <= firstMonth}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeftIcon className="rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="next month"
            disabled={month >= addMonths(firstMonth, 4)}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRightIcon className="rtl:rotate-180" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {months.map((value) => {
          const grid = monthGrid(value);
          return (
            <div key={value} className="grid gap-2">
              <p className="text-center font-display font-semibold">
                {formatDate(value, locale, 'month')}
              </p>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
                {WEEKDAYS.map((day) => (
                  <span key={day}>
                    {new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' }).format(
                      new Date(`${day}T00:00:00Z`),
                    )}
                  </span>
                ))}
              </div>
              {isPending ? (
                <Skeleton className="h-64 rounded-xl" />
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {grid.cells.map((day, index) => {
                    if (!day) return <span key={`pad-${index}`} />;
                    const past = day < today;
                    const isBooked = !past && booked.has(day);
                    const isPartial = !past && partial.has(day);
                    const rate = rates.get(day);
                    const isEdge = day === selection.start || day === selection.end;
                    const inRange = !!selection.end && day > selection.start && day < selection.end;
                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={past || isBooked}
                        onClick={() => pick(day)}
                        aria-pressed={isEdge || inRange}
                        aria-label={formatDate(day, locale, 'weekday')}
                        className={cn(
                          'relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg text-sm transition-colors hover:bg-secondary disabled:cursor-not-allowed',
                          past && 'text-muted-foreground/40',
                          isBooked && 'bg-destructive/8 text-destructive/50 line-through',
                          isPartial && !isEdge && 'bg-stripes text-amber-600 dark:text-amber-400',
                          inRange && 'bg-primary/12 text-foreground hover:bg-primary/20',
                          isEdge && 'bg-primary text-primary-foreground hover:bg-primary',
                        )}
                      >
                        <span className="font-medium tabular-nums">{Number(day.slice(8))}</span>
                        {rate && !past && !isBooked && (
                          <span
                            className={cn(
                              'flex items-center text-[9px] leading-none tabular-nums opacity-70',
                              rate.dynamic &&
                                'font-semibold text-amber-600 opacity-100 dark:text-amber-400',
                              isEdge && 'text-primary-foreground',
                            )}
                          >
                            {rate.dynamic && <ZapIcon className="size-2" />}
                            {formatNumber(Math.round(rate.rateFils / 100), locale)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <Legend className="border bg-card" label={t('legend.available')} />
        <Legend className="bg-stripes text-amber-500" label={t('legend.partial')} />
        <Legend className="bg-destructive/15" label={t('legend.booked')} />
        <Legend className="bg-primary" label={t('legend.selected')} />
        <li className="flex items-center gap-1.5">
          <ZapIcon className="size-3 text-amber-500" />
          {t('legend.dynamic')}
        </li>
      </ul>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={cn('size-3 rounded', className)} />
      {label}
    </li>
  );
}
