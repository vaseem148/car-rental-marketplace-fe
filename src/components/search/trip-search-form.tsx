'use client';

import { CalendarIcon, MapPinIcon, SearchIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { useMeta } from '@/lib/queries/catalog';
import { addDays, daysBetween, dubaiToday, TIME_SLOTS } from '@/lib/dubai-time';
import { cn } from '@/lib/utils';

export interface Trip {
  location: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
}

/** Hub, pickup and return: the search every rental starts with. */
export function TripSearchForm({
  initial,
  onSearch,
  submitLabel,
  className,
}: {
  initial: Trip;
  onSearch: (trip: Trip) => void;
  submitLabel: string;
  className?: string;
}) {
  const t = useTranslations('search');
  const locale = useLocale();
  const { data: meta } = useMeta();
  const [trip, setTrip] = useState(initial);
  const today = dubaiToday();

  const update = (patch: Partial<Trip>) =>
    setTrip((current) => {
      const next = { ...current, ...patch };
      if (daysBetween(next.pickupDate, next.returnDate) < 1) {
        next.returnDate = addDays(next.pickupDate, 1);
      }
      return next;
    });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(trip);
  };

  return (
    <form
      onSubmit={submit}
      className={cn(
        'grid gap-3 rounded-3xl border bg-card p-3 text-card-foreground shadow-2xl shadow-black/10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_auto] lg:items-end',
        className,
      )}
    >
      <Field label={t('location')} icon={MapPinIcon}>
        <NativeSelect
          aria-label={t('location')}
          value={trip.location}
          onChange={(event) => update({ location: event.target.value })}
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        >
          {(meta?.locations ?? []).map((location) => (
            <option key={location.code} value={location.code}>
              {locale === 'ar' ? location.nameAr : location.nameEn}
            </option>
          ))}
          {!meta && <option value={trip.location}>{trip.location}</option>}
        </NativeSelect>
      </Field>

      <Field label={t('pickup')} icon={CalendarIcon}>
        <DateTime
          date={trip.pickupDate}
          time={trip.pickupTime}
          min={today}
          labels={{ date: `${t('pickup')} ${t('date')}`, time: `${t('pickup')} ${t('time')}` }}
          onChange={(date, time) => update({ pickupDate: date, pickupTime: time })}
        />
      </Field>

      <Field label={t('return')} icon={CalendarIcon}>
        <DateTime
          date={trip.returnDate}
          time={trip.returnTime}
          min={addDays(trip.pickupDate, 1)}
          labels={{ date: `${t('return')} ${t('date')}`, time: `${t('return')} ${t('time')}` }}
          onChange={(date, time) => update({ returnDate: date, returnTime: time })}
        />
      </Field>

      <Button type="submit" size="lg" className="h-14 sm:col-span-2 lg:col-span-1">
        <SearchIcon />
        {submitLabel}
      </Button>
    </form>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: typeof MapPinIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-0.5 rounded-2xl bg-secondary/60 px-3.5 pt-2 pb-1 transition-colors focus-within:bg-secondary">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </span>
      {children}
    </div>
  );
}

function DateTime({
  date,
  time,
  min,
  labels,
  onChange,
}: {
  date: string;
  time: string;
  min: string;
  labels: { date: string; time: string };
  onChange: (date: string, time: string) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="date"
        aria-label={labels.date}
        value={date}
        min={min}
        required
        onChange={(event) => event.target.value && onChange(event.target.value, time)}
        className="h-10 min-w-0 flex-1 bg-transparent text-sm font-medium outline-none"
      />
      <select
        aria-label={labels.time}
        value={time}
        onChange={(event) => onChange(date, event.target.value)}
        className="h-10 cursor-pointer bg-transparent text-sm font-medium tabular-nums outline-none"
      >
        {TIME_SLOTS.map((slot) => (
          <option key={slot} value={slot}>
            {slot}
          </option>
        ))}
      </select>
    </div>
  );
}
