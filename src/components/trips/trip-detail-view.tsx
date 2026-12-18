'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeftIcon,
  CalendarIcon,
  FuelIcon,
  GaugeIcon,
  LoaderCircleIcon,
  MapPinIcon,
  PhoneIcon,
  StarIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { ChargesList } from '@/components/booking/charges-list';
import { DepositCard } from '@/components/booking/deposit-card';
import { EventTimeline } from '@/components/booking/event-timeline';
import { PriceBreakdown } from '@/components/booking/price-breakdown';
import { StatusBadge } from '@/components/booking/status-badge';
import { CarImage } from '@/components/cars/car-image';
import { DamageReports } from '@/components/damage/damage-reports';
import { ErrorState, PageSpinner } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/input';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import type { BookingDetail, Quote } from '@/lib/api/types';
import { formatAED, formatDate, humanize } from '@/lib/format';
import { useBooking } from '@/lib/queries/bookings';
import { cn } from '@/lib/utils';

export function TripDetailView({ id }: { id: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const booking = useBooking(id);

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
  const hub = (location: BookingDetail['pickupLocation']) =>
    locale === 'ar' ? location.nameAr : location.nameEn;
  const pickupInspection = data.inspections.find((item) => item.kind === 'pickup');
  const returnInspection = data.inspections.find((item) => item.kind === 'return');

  return (
    <div className="container-page py-8">
      <Button variant="ghost" size="sm" asChild className="-ms-2 mb-4">
        <Link href="/bookings">
          <ArrowLeftIcon className="rtl:rotate-180" />
          {t('trip.back')}
        </Link>
      </Button>

      <div className="mb-6 flex flex-col gap-5 rounded-3xl border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl sm:w-56">
          <CarImage src={data.car.image} alt={data.car.title} sizes="224px" priority />
        </div>
        <div className="grid flex-1 gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">{data.car.title}</h1>
            <StatusBadge status={data.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {t('trips.ref', { ref: data.reference })} · {data.vendor.name}
          </p>
          <div className="flex flex-wrap gap-2">
            {data.status === 'pending' && (
              <Button asChild>
                <Link href={`/checkout/${data.id}`}>{t('trips.payNow')}</Link>
              </Button>
            )}
            {data.vendor.phone && (
              <Button variant="outline" asChild>
                <a href={`tel:${data.vendor.phone}`}>
                  <PhoneIcon />
                  {t('trip.contact', { vendor: data.vendor.name })}
                </a>
              </Button>
            )}
            {data.cancellation?.allowed && <CancelDialog booking={data} />}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Moment
              label={t('trip.pickup')}
              when={formatDate(data.pickupAt, locale, 'dateTime')}
              where={hub(data.pickupLocation)}
            />
            <Moment
              label={t('trip.return')}
              when={formatDate(data.returnAt, locale, 'dateTime')}
              where={hub(data.returnLocation)}
            />
          </div>

          {data.deposit && (
            <Section title={t('trip.deposit')}>
              <DepositCard deposit={data.deposit} charges={data.charges} />
            </Section>
          )}

          {['returned', 'settled', 'picked_up'].includes(data.status) && (
            <Section title={t('trip.charges')}>
              <ChargesList charges={data.charges} />
            </Section>
          )}

          {data.damageReports && data.damageReports.length > 0 && (
            <Section title={t('trip.damage')}>
              <DamageReports reports={data.damageReports} />
            </Section>
          )}

          {(pickupInspection || returnInspection) && (
            <Section title={t('trip.inspections')}>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: t('trip.pickupInspection'), item: pickupInspection },
                  { label: t('trip.returnInspection'), item: returnInspection },
                ].map(({ label, item }) =>
                  item ? (
                    <div key={label} className="grid gap-2 rounded-2xl bg-secondary/60 p-3 text-sm">
                      <p className="font-medium">{label}</p>
                      <p className="flex items-center gap-2 text-muted-foreground tabular-nums">
                        <GaugeIcon className="size-4" />
                        {t('common.km', { value: item.odometerKm.toLocaleString('en') })}
                      </p>
                      <p className="flex items-center gap-2 text-muted-foreground">
                        <FuelIcon className="size-4" />
                        {t('common.fuel', { value: item.fuelEighths })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.recordedAt, locale, 'dateTime')}
                      </p>
                    </div>
                  ) : null,
                )}
              </div>
            </Section>
          )}

          {data.canReview && <ReviewForm bookingId={data.id} />}
          {data.review && (
            <Section title={t('trip.yourReview')}>
              <Stars value={data.review.rating} />
              {data.review.comment && (
                <p className="text-sm text-muted-foreground">{data.review.comment}</p>
              )}
            </Section>
          )}
        </div>

        <aside className="grid content-start gap-6">
          <Section title={t('trip.priceBreakdown')}>
            <PriceBreakdown quote={quote} compact />
          </Section>
          {data.payments.length > 0 && (
            <Section title={t('trip.payments')}>
              <ul className="grid gap-2 text-sm">
                {data.payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">
                      {humanize(payment.kind)} ·{' '}
                      {formatDate(payment.createdAt, locale, 'dateShort')}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatAED(payment.amountFils, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title={t('trip.timeline')}>
            <EventTimeline events={data.events} />
          </Section>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-3xl border bg-card p-5">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Moment({ label, when, where }: { label: string; when: string; where: string }) {
  return (
    <div className="grid gap-2 rounded-3xl border bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="flex items-center gap-2 font-semibold">
        <CalendarIcon className="size-4 text-primary" />
        {when}
      </p>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <MapPinIcon className="size-4" />
        {where}
      </p>
    </div>
  );
}

function Stars({ value, onChange }: { value: number; onChange?: (value: number) => void }) {
  return (
    <div className="flex gap-1" role={onChange ? 'radiogroup' : undefined}>
      {Array.from({ length: 5 }, (_, index) => (
        <button
          key={index}
          type="button"
          disabled={!onChange}
          aria-label={`${index + 1}/5`}
          onClick={() => onChange?.(index + 1)}
          className={cn('rounded p-0.5', onChange && 'cursor-pointer hover:scale-110')}
        >
          <StarIcon
            className={cn(
              'size-6',
              index < value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30',
            )}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewForm({ bookingId }: { bookingId: string }) {
  const t = useTranslations('trip');
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const submit = useMutation({
    mutationFn: () =>
      api<BookingDetail>(`/bookings/${bookingId}/review`, {
        method: 'POST',
        body: { rating, comment: comment.trim() || null },
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['booking', bookingId], updated);
      toast.success(t('reviewThanks'));
    },
    onError: (error) => toast.error(error.message),
  });
  return (
    <Section title={t('reviewTitle')}>
      <Stars value={rating} onChange={setRating} />
      <Textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder={t('reviewComment')}
        maxLength={1000}
      />
      <Button className="w-fit" disabled={submit.isPending} onClick={() => submit.mutate()}>
        {submit.isPending && <LoaderCircleIcon className="animate-spin" />}
        {t('reviewSubmit')}
      </Button>
    </Section>
  );
}

function CancelDialog({ booking }: { booking: BookingDetail }) {
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const preview = booking.cancellation;
  const cancel = useMutation({
    mutationFn: () =>
      api<BookingDetail>(`/bookings/${booking.id}/cancel`, {
        method: 'POST',
        body: { reason: reason.trim() || null },
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['booking', booking.id], updated);
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setOpen(false);
      toast.success(t('trip.cancelled'));
    },
    onError: (error) => toast.error(error.message),
  });
  if (!preview) return null;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{t('trip.cancel')}</Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('common.close')}>
        <DialogHeader>
          <DialogTitle>{t('trip.cancelTitle')}</DialogTitle>
          <DialogDescription>
            {preview.free
              ? t('trip.cancelFree', { amount: formatAED(preview.refundFils, locale) })
              : t('trip.cancelFee', {
                  fee: formatAED(preview.feeFils, locale),
                  refund: formatAED(preview.refundFils, locale),
                })}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder={t('trip.cancelReason')}
          maxLength={200}
        />
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t('common.back')}
          </Button>
          <Button variant="destructive" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            {cancel.isPending && <LoaderCircleIcon className="animate-spin" />}
            {t('trip.cancelConfirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
