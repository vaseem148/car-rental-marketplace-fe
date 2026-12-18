'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarIcon,
  CreditCardIcon,
  IdCardIcon,
  LoaderCircleIcon,
  LockIcon,
  MapPinIcon,
  TimerIcon,
  TimerOffIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { EligibilityChecks } from '@/components/booking/eligibility-checks';
import { PriceBreakdown } from '@/components/booking/price-breakdown';
import { CarImage } from '@/components/cars/car-image';
import { EmptyState, ErrorState, PageSpinner } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Link, useRouter } from '@/i18n/navigation';
import { api, newIdempotencyKey } from '@/lib/api/client';
import type { BookingDetail, Quote } from '@/lib/api/types';
import { formatAED, formatCountdown, formatDate } from '@/lib/format';
import { useBooking } from '@/lib/queries/bookings';
import { useMeta } from '@/lib/queries/catalog';

const SCENARIOS = {
  success: 'pm_card_visa',
  declined: 'pm_card_chargeDeclined',
  depositDeclined: 'pm_card_chargeDeclinedInsufficientFunds',
} as const;

function useCountdown(until: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [until]);
  return until ? Date.parse(until) - now : null;
}

export function CheckoutView({ bookingId }: { bookingId: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const booking = useBooking(bookingId);
  const { data: meta } = useMeta();
  const [scenario, setScenario] = useState<keyof typeof SCENARIOS>('success');
  const idempotencyKey = useRef<{ key: string; method: string } | null>(null);
  const remaining = useCountdown(
    booking.data?.status === 'pending' ? booking.data.holdExpiresAt : null,
  );

  const pay = useMutation({
    mutationFn: () => {
      const method = SCENARIOS[scenario];
      if (idempotencyKey.current?.method !== method) {
        idempotencyKey.current = { key: newIdempotencyKey(), method };
      }
      return api<BookingDetail>(`/bookings/${bookingId}/pay`, {
        method: 'POST',
        body: { paymentMethod: method },
        headers: { 'Idempotency-Key': idempotencyKey.current.key },
      });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['booking', bookingId], updated);
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success(t('checkout.paid'));
      router.replace(`/bookings/${bookingId}`);
    },
    onError: (error) => {
      // A declined card gets a fresh key, so the retry with another card is a new attempt.
      idempotencyKey.current = null;
      toast.error(error.message);
    },
  });

  if (booking.isPending) return <PageSpinner />;
  if (booking.isError) {
    return (
      <div className="container-page py-16">
        <ErrorState title={t('common.errorTitle')} body={booking.error.message} />
      </div>
    );
  }

  const data = booking.data;
  const quote = data.quote as unknown as Quote;
  const expired = data.status === 'expired' || (remaining !== null && remaining <= 0);
  const hub = (location: BookingDetail['pickupLocation']) =>
    locale === 'ar' ? location.nameAr : location.nameEn;

  if (expired) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={TimerOffIcon}
          title={t('checkout.expiredTitle')}
          body={t('checkout.expiredBody')}
          action={
            <Button asChild>
              <Link href={`/cars/${data.car.id}`}>{t('checkout.searchAgain')}</Link>
            </Button>
          }
        />
      </div>
    );
  }
  if (data.status !== 'pending') {
    return (
      <div className="container-page py-16">
        <EmptyState
          title={t('checkout.notPending', { status: t(`status.${data.status as 'confirmed'}`) })}
          action={
            <Button asChild>
              <Link href={`/bookings/${data.id}`}>{t('trips.title')}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const licence = data.licenceCheck;
  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold tracking-tight">{t('checkout.title')}</h1>
        <span
          className="flex items-center gap-2 rounded-xl bg-warning/20 px-3 py-2 text-sm font-semibold text-warning-foreground tabular-nums"
          role="timer"
        >
          <TimerIcon className="size-4" />
          {t('checkout.heldFor', { time: formatCountdown(remaining ?? 0) })}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="grid content-start gap-6">
          <section className="grid gap-5 rounded-3xl border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <CreditCardIcon className="size-5 text-primary" />
              {t('checkout.payment')}
            </h2>
            <p className="rounded-2xl bg-primary/8 p-3 text-sm text-primary">
              {t('checkout.testMode')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('checkout.cardNumber')} htmlFor="card" className="sm:col-span-2">
                <Input
                  id="card"
                  dir="ltr"
                  readOnly
                  value="4242 4242 4242 4242"
                  className="font-mono"
                />
              </Field>
              <Field label={t('checkout.expiry')} htmlFor="expiry">
                <Input id="expiry" dir="ltr" readOnly value="12 / 34" className="font-mono" />
              </Field>
              <Field label={t('checkout.cvc')} htmlFor="cvc">
                <Input id="cvc" dir="ltr" readOnly value="123" className="font-mono" />
              </Field>
              <Field label={t('checkout.scenario')} htmlFor="scenario" className="sm:col-span-2">
                <NativeSelect
                  id="scenario"
                  value={scenario}
                  onChange={(event) => setScenario(event.target.value as keyof typeof SCENARIOS)}
                >
                  {Object.keys(SCENARIOS).map((key) => (
                    <option key={key} value={key}>
                      {t(`checkout.scenarios.${key as 'success'}`)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <p className="text-sm text-muted-foreground">
              {t('checkout.depositNote', {
                amount: formatAED(data.depositFils, locale),
                days: meta?.depositReleaseDays ?? 21,
              })}
            </p>
            <Button size="lg" disabled={pay.isPending} onClick={() => pay.mutate()}>
              {pay.isPending ? <LoaderCircleIcon className="animate-spin" /> : <LockIcon />}
              {pay.isPending
                ? t('checkout.paying')
                : t('checkout.pay', { amount: formatAED(data.totalFils, locale) })}
            </Button>
          </section>

          <section className="grid gap-4 rounded-3xl border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <IdCardIcon className="size-5 text-primary" />
              {t('checkout.licence')}
            </h2>
            {licence ? (
              <>
                <p className="text-sm">
                  {licence.status === 'eligible'
                    ? t('checkout.licenceOk')
                    : t('checkout.licenceReview')}
                </p>
                <EligibilityChecks eligibility={licence} />
              </>
            ) : (
              <div className="grid gap-3 rounded-2xl border border-dashed p-4">
                <p className="font-semibold">{t('checkout.licenceMissingTitle')}</p>
                <p className="text-sm text-muted-foreground">{t('checkout.licenceMissingBody')}</p>
                <Button variant="outline" asChild className="w-fit">
                  <Link href={{ pathname: '/licence', query: { next: `/checkout/${data.id}` } }}>
                    <IdCardIcon />
                    {t('checkout.scanNow')}
                  </Link>
                </Button>
              </div>
            )}
          </section>
        </div>

        <aside className="grid content-start gap-4 rounded-3xl border bg-card p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-semibold">{t('checkout.summary')}</h2>
          <div className="flex items-center gap-3">
            <div className="relative aspect-[4/3] w-28 overflow-hidden rounded-xl">
              <CarImage src={data.car.image} alt={data.car.title} sizes="112px" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{data.car.title}</p>
              <p className="text-sm text-muted-foreground">{data.vendor.name}</p>
              <p className="text-xs text-muted-foreground">
                {t('trips.ref', { ref: data.reference })}
              </p>
            </div>
          </div>
          <ul className="grid gap-2 text-sm">
            <li className="flex items-start gap-2">
              <CalendarIcon className="mt-0.5 size-4 text-muted-foreground" />
              {formatDate(data.pickupAt, locale, 'dateTime')} →{' '}
              {formatDate(data.returnAt, locale, 'dateTime')}
            </li>
            <li className="flex items-start gap-2">
              <MapPinIcon className="mt-0.5 size-4 text-muted-foreground" />
              {hub(data.pickupLocation)}
              {data.returnLocation.code !== data.pickupLocation.code &&
                ` → ${hub(data.returnLocation)}`}
            </li>
          </ul>
          <PriceBreakdown quote={quote} compact />
        </aside>
      </div>
    </div>
  );
}
