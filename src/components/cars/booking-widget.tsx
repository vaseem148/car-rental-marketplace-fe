'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircleIcon, LockIcon, MinusIcon, PlusIcon, TimerIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef } from 'react';
import { toast } from 'sonner';
import { PriceBreakdown } from '@/components/booking/price-breakdown';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { usePathname, useRouter } from '@/i18n/navigation';
import { api, ApiError, newIdempotencyKey } from '@/lib/api/client';
import type { BookingDetail, CarDetail, Meta, RentalRequest } from '@/lib/api/types';
import { useAuth } from '@/lib/auth/auth-provider';
import { addDays, dubaiToday, TIME_SLOTS, toApiDateTime } from '@/lib/dubai-time';
import { formatAED } from '@/lib/format';
import { useQuote } from '@/lib/queries/catalog';
import { cn } from '@/lib/utils';

export interface Draft {
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  insurancePlan: 'standard' | 'full';
  extras: Record<string, number>;
}

export function toRentalRequest(draft: Draft): RentalRequest {
  return {
    pickupLocation: draft.pickupLocation,
    returnLocation: draft.returnLocation,
    pickupAt: toApiDateTime(draft.pickupDate, draft.pickupTime),
    returnAt: toApiDateTime(draft.returnDate, draft.returnTime),
    insurancePlan: draft.insurancePlan,
    extras: Object.entries(draft.extras)
      .filter(([, quantity]) => quantity > 0)
      .map(([code, quantity]) => ({ code: code as 'gps', quantity })),
  };
}

/** Dates, cover and extras on the left of the price; a live quote from the API on the right. */
export function BookingWidget({
  car,
  meta,
  draft,
  onChange,
}: {
  car: CarDetail;
  meta: Meta | undefined;
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const request = toRentalRequest(draft);
  const quote = useQuote(car.id, request);
  const idempotencyKey = useRef<{ key: string; body: string } | null>(null);

  const reserve = useMutation({
    mutationFn: () => {
      const body = { ...request, carId: car.id };
      const fingerprint = JSON.stringify(body);
      // Retrying the same request reuses its key, so a double submit cannot create two holds.
      if (idempotencyKey.current?.body !== fingerprint) {
        idempotencyKey.current = { key: newIdempotencyKey(), body: fingerprint };
      }
      return api<BookingDetail>('/bookings', {
        method: 'POST',
        body,
        headers: { 'Idempotency-Key': idempotencyKey.current.key },
      });
    },
    onSuccess: (booking) => router.push(`/checkout/${booking.id}`),
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'CAR_UNAVAILABLE') {
        toast.error(t('booking.conflict'));
        void queryClient.invalidateQueries({ queryKey: ['availability', car.id] });
        void queryClient.invalidateQueries({ queryKey: ['quote', car.id] });
        return;
      }
      toast.error(error.message);
    },
  });

  const hubName = (code: string) => {
    const location = meta?.locations.find((item) => item.code === code);
    return location ? (locale === 'ar' ? location.nameAr : location.nameEn) : code;
  };
  const data = quote.data;
  const unavailable = data && !data.available;

  return (
    <div className="grid gap-5 rounded-3xl border bg-card p-5 shadow-xl shadow-black/5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-bold">{t('booking.title')}</h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatAED(car.dailyRateFils, locale)}
          {t('common.perDay')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SelectField
          label={t('booking.pickupLocation')}
          value={draft.pickupLocation}
          onChange={(value) => onChange({ pickupLocation: value })}
          options={(meta?.locations ?? []).map((location) => ({
            value: location.code,
            label: hubName(location.code),
          }))}
        />
        <SelectField
          label={t('booking.returnLocation')}
          value={draft.returnLocation}
          onChange={(value) => onChange({ returnLocation: value })}
          options={(meta?.locations ?? []).map((location) => ({
            value: location.code,
            label: hubName(location.code),
          }))}
        />
        <DateField
          className="col-span-2"
          label={t('booking.pickup')}
          date={draft.pickupDate}
          time={draft.pickupTime}
          min={dubaiToday()}
          onChange={(date, time) =>
            onChange({
              pickupDate: date,
              pickupTime: time,
              ...(date >= draft.returnDate ? { returnDate: addDays(date, 1) } : {}),
            })
          }
        />
        <DateField
          className="col-span-2"
          label={t('booking.return')}
          date={draft.returnDate}
          time={draft.returnTime}
          min={addDays(draft.pickupDate, 1)}
          onChange={(date, time) => onChange({ returnDate: date, returnTime: time })}
        />
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{t('booking.cover')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['standard', 'full'] as const).map((plan) => (
            <button
              key={plan}
              type="button"
              aria-pressed={draft.insurancePlan === plan}
              onClick={() => onChange({ insurancePlan: plan })}
              className={cn(
                'grid cursor-pointer gap-0.5 rounded-2xl border p-3 text-start transition-colors hover:border-primary/50',
                draft.insurancePlan === plan && 'border-primary bg-primary/8 ring-1 ring-primary',
              )}
            >
              <span className="text-sm font-semibold">{t(`booking.${plan}`)}</span>
              <span className="text-xs text-muted-foreground">
                {plan === 'standard'
                  ? t('booking.standardHint', { excess: formatAED(car.excessFils, locale) })
                  : t('booking.fullHint', { price: formatAED(car.fullCdwDailyFils, locale) })}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      {meta && meta.extras.length > 0 && (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">{t('booking.extras')}</legend>
          {meta.extras.map((extra) => {
            const quantity = draft.extras[extra.code] ?? 0;
            const set = (value: number) =>
              onChange({ extras: { ...draft.extras, [extra.code]: value } });
            return (
              <div key={extra.code} className="flex items-center gap-3">
                <div className="grid flex-1">
                  <span className="text-sm">{t(`lines.${extra.code as 'gps'}`)}</span>
                  <span className="text-xs text-muted-foreground">
                    {t('booking.extraPrice', {
                      price: formatAED(extra.perDayFils, locale),
                      cap: formatAED(extra.capFils, locale),
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`- ${extra.code}`}
                    disabled={quantity === 0}
                    onClick={() => set(quantity - 1)}
                  >
                    <MinusIcon />
                  </Button>
                  <span className="w-4 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`+ ${extra.code}`}
                    disabled={quantity >= extra.maxQuantity}
                    onClick={() => set(quantity + 1)}
                  >
                    <PlusIcon />
                  </Button>
                </div>
              </div>
            );
          })}
        </fieldset>
      )}

      <div className="border-t pt-4">
        {quote.isError ? (
          <p className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
            {quote.error.message}
          </p>
        ) : !data ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircleIcon className="size-4 animate-spin" />
            {t('booking.quoting')}
          </p>
        ) : (
          <div className={cn('transition-opacity', quote.isFetching && 'opacity-60')}>
            {unavailable && (
              <p className="mb-3 rounded-2xl bg-destructive/10 p-3 text-sm font-medium text-destructive">
                {t('booking.unavailable')}
              </p>
            )}
            <PriceBreakdown quote={data} />
            {data.dayRates.some((day) => day.dynamic) && (
              <p className="mt-3 text-xs text-muted-foreground">{t('booking.dynamicNote')}</p>
            )}
          </div>
        )}
      </div>

      {status === 'authenticated' ? (
        <Button
          size="lg"
          disabled={!data || unavailable || quote.isFetching || reserve.isPending}
          onClick={() => reserve.mutate()}
        >
          {reserve.isPending ? <LoaderCircleIcon className="animate-spin" /> : <LockIcon />}
          {reserve.isPending ? t('booking.reserving') : t('booking.reserve')}
        </Button>
      ) : (
        <Button
          size="lg"
          disabled={status === 'loading'}
          onClick={() =>
            router.push({
              pathname: '/login',
              query: { next: `${pathname}?${new URLSearchParams(window.location.search)}` },
            })
          }
        >
          {t('booking.signInToBook')}
        </Button>
      )}
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <TimerIcon className="mt-0.5 size-3.5 shrink-0" />
        {t('booking.holdNote', { minutes: meta?.holdMinutes ?? 10 })}
      </p>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      <NativeSelect
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="text-foreground"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {options.length === 0 && <option value={value}>{value}</option>}
      </NativeSelect>
    </label>
  );
}

function DateField({
  label,
  date,
  time,
  min,
  onChange,
  className,
}: {
  className?: string;
  label: string;
  date: string;
  time: string;
  min?: string;
  onChange: (date: string, time: string) => void;
}) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex overflow-hidden rounded-lg border border-input bg-card shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
        <input
          type="date"
          aria-label={`${label} date`}
          value={date}
          min={min}
          onChange={(event) => event.target.value && onChange(event.target.value, time)}
          className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
        />
        <select
          aria-label={`${label} time`}
          value={time}
          onChange={(event) => onChange(date, event.target.value)}
          className="h-10 cursor-pointer border-s bg-transparent px-1.5 text-sm tabular-nums outline-none"
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
