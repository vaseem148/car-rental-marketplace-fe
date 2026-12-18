'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeftIcon,
  BotIcon,
  CalendarIcon,
  IdCardIcon,
  KeyRoundIcon,
  LoaderCircleIcon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  ScanSearchIcon,
  UndoIcon,
  WalletIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { ChargesList } from '@/components/booking/charges-list';
import { DepositCard } from '@/components/booking/deposit-card';
import { EligibilityChecks } from '@/components/booking/eligibility-checks';
import { EventTimeline } from '@/components/booking/event-timeline';
import { PriceBreakdown } from '@/components/booking/price-breakdown';
import { StatusBadge } from '@/components/booking/status-badge';
import { CarImage } from '@/components/cars/car-image';
import { DamageReports } from '@/components/damage/damage-reports';
import { ErrorState, PageSpinner } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import type { BookingDetail, DamageFinding, DamageReport, Quote } from '@/lib/api/types';
import { formatAED, formatDate } from '@/lib/format';
import { useDamageReports, useVendorBooking } from '@/lib/queries/vendor';
import { cn } from '@/lib/utils';

function useBookingMutation<TInput>(
  bookingId: string,
  request: (input: TInput) => Promise<unknown>,
  success: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: (result) => {
      if (result && typeof result === 'object' && 'reference' in result) {
        queryClient.setQueryData(['vendor', 'booking', bookingId], result as BookingDetail);
      }
      void queryClient.invalidateQueries({ queryKey: ['vendor'] });
      toast.success(success);
    },
    onError: (error) => toast.error(error.message),
  });
}

export function BookingOpsView({ id }: { id: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const booking = useVendorBooking(id);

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
  const pickup = data.inspections.find((item) => item.kind === 'pickup');

  return (
    <div className="container-page py-8">
      <Button variant="ghost" size="sm" asChild className="-ms-2 mb-4">
        <Link href="/vendor/bookings">
          <ArrowLeftIcon className="rtl:rotate-180" />
          {t('ops.back')}
        </Link>
      </Button>

      <div className="mb-6 grid gap-4 rounded-3xl border bg-card p-4 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl md:w-48">
          <CarImage src={data.car.image} alt={data.car.title} sizes="192px" priority />
        </div>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">{data.car.title}</h1>
            <StatusBadge status={data.status} />
          </div>
          <p className="text-sm text-muted-foreground" dir="auto">
            {t('trips.ref', { ref: data.reference })}
            {data.car.plateCode ? ` · ${data.car.plateCode}` : ''}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="size-4 text-muted-foreground" />
              {formatDate(data.pickupAt, locale, 'dateTime')} →{' '}
              {formatDate(data.returnAt, locale, 'dateTime')}
            </span>
            <span className="text-muted-foreground">
              {hub(data.pickupLocation)}
              {data.returnLocation.code !== data.pickupLocation.code &&
                ` → ${hub(data.returnLocation)}`}
            </span>
          </p>
        </div>
        {data.customer && (
          <div className="grid gap-1 rounded-2xl bg-secondary/60 p-3 text-sm">
            <p className="text-xs text-muted-foreground">{t('ops.customer')}</p>
            <p className="font-semibold">{data.customer.fullName}</p>
            <a
              href={`mailto:${data.customer.email}`}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <MailIcon className="size-3.5" />
              {data.customer.email}
            </a>
            {data.customer.phone && (
              <a
                href={`tel:${data.customer.phone}`}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                dir="ltr"
              >
                <PhoneIcon className="size-3.5" />
                {data.customer.phone}
              </a>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-6">
          {data.status === 'confirmed' && <PickupForm booking={data} />}
          {data.status === 'picked_up' && (
            <ReturnForm booking={data} minOdometer={pickup?.odometerKm ?? 0} />
          )}
          {['returned', 'settled'].includes(data.status) && (
            <>
              <ChargesPanel booking={data} />
              <DamagePanel booking={data} />
              <SettlementPanel booking={data} />
            </>
          )}
          {data.licenceCheck && (
            <Section title={t('ops.licence')} icon={<IdCardIcon className="size-5 text-primary" />}>
              {data.requiresLicenceReview && data.status === 'confirmed' && (
                <p className="rounded-2xl bg-warning/15 p-3 text-sm">
                  {t('ops.licenceNeedsReview')}
                </p>
              )}
              <EligibilityChecks eligibility={data.licenceCheck} />
            </Section>
          )}
        </div>

        <aside className="grid content-start gap-6">
          {data.deposit && (
            <Section title={t('trip.deposit')}>
              <DepositCard deposit={data.deposit} charges={data.charges} />
            </Section>
          )}
          <Section title={t('trip.priceBreakdown')}>
            <PriceBreakdown quote={quote} compact />
          </Section>
          <Section title={t('trip.timeline')}>
            <EventTimeline events={data.events} />
          </Section>
        </aside>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 rounded-3xl border bg-card p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function FuelPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = useTranslations('ops');
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">
        {t('fuelLevel')} <span className="text-muted-foreground tabular-nums">{value}/8</span>
      </span>
      <div className="flex gap-1" dir="ltr">
        {Array.from({ length: 8 }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${index + 1}/8`}
            onClick={() => onChange(index + 1)}
            className={cn(
              'h-6 flex-1 cursor-pointer rounded-md border transition-colors',
              index < value ? 'border-primary bg-primary' : 'bg-secondary hover:bg-primary/20',
            )}
          />
        ))}
      </div>
    </div>
  );
}

function PickupForm({ booking }: { booking: BookingDetail }) {
  const t = useTranslations('ops');
  const [fuel, setFuel] = useState(8);
  const [checks, setChecks] = useState({ exterior: false, interior: false, documents: false });
  const submit = useBookingMutation(
    booking.id,
    (body: Record<string, unknown>) =>
      api<BookingDetail>(`/vendor/bookings/${booking.id}/pickup`, { method: 'POST', body }),
    t('pickedUp'),
  );
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    submit.mutate({
      odometerKm: Number(form.get('odometer')),
      fuelEighths: fuel,
      checklist: checks,
      notes: String(form.get('notes') ?? '').trim() || null,
      agreementAccepted: form.get('agreement') === 'on',
      signedName: String(form.get('signedName') ?? '').trim(),
      licenceVerified: form.get('licenceVerified') === 'on',
    });
  };
  return (
    <Section title={t('pickupTitle')} icon={<KeyRoundIcon className="size-5 text-primary" />}>
      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('odometer')} htmlFor="odometer">
            <Input
              id="odometer"
              name="odometer"
              type="number"
              min={0}
              required
              inputMode="numeric"
            />
          </Field>
          <FuelPicker value={fuel} onChange={setFuel} />
        </div>
        <div className="grid gap-2 rounded-2xl bg-secondary/50 p-3">
          {(Object.keys(checks) as (keyof typeof checks)[]).map((key) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={checks[key]}
                onChange={(event) => setChecks({ ...checks, [key]: event.target.checked })}
              />
              {t(`checklist.${key}`)}
            </label>
          ))}
        </div>
        <Field label={t('notes')} htmlFor="notes">
          <Textarea id="notes" name="notes" maxLength={1000} />
        </Field>
        {booking.requiresLicenceReview && (
          <label className="flex items-center gap-2 rounded-2xl bg-warning/15 p-3 text-sm font-medium">
            <input
              type="checkbox"
              name="licenceVerified"
              className="size-4 accent-[var(--primary)]"
            />
            {t('licenceVerified')}
          </label>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="agreement"
            required
            className="size-4 accent-[var(--primary)]"
          />
          {t('agreement')}
        </label>
        <Field label={t('signedName')} htmlFor="signedName">
          <Input
            id="signedName"
            name="signedName"
            required
            minLength={2}
            defaultValue={booking.customer?.fullName}
          />
        </Field>
        <Button type="submit" size="lg" className="w-fit" disabled={submit.isPending}>
          {submit.isPending ? <LoaderCircleIcon className="animate-spin" /> : <KeyRoundIcon />}
          {t('handOver')}
        </Button>
      </form>
    </Section>
  );
}

function ReturnForm({ booking, minOdometer }: { booking: BookingDetail; minOdometer: number }) {
  const t = useTranslations('ops');
  const [fuel, setFuel] = useState(8);
  const submit = useBookingMutation(
    booking.id,
    (body: Record<string, unknown>) =>
      api<BookingDetail>(`/vendor/bookings/${booking.id}/return`, { method: 'POST', body }),
    t('returned'),
  );
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    submit.mutate({
      odometerKm: Number(form.get('odometer')),
      fuelEighths: fuel,
      notes: String(form.get('notes') ?? '').trim() || null,
    });
  };
  return (
    <Section title={t('returnTitle')} icon={<UndoIcon className="size-5 text-primary" />}>
      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('odometer')} htmlFor="odometer">
            <Input
              id="odometer"
              name="odometer"
              type="number"
              min={minOdometer}
              defaultValue={minOdometer}
              required
            />
          </Field>
          <FuelPicker value={fuel} onChange={setFuel} />
        </div>
        <Field label={t('notes')} htmlFor="notes">
          <Textarea id="notes" name="notes" maxLength={1000} />
        </Field>
        <Button type="submit" size="lg" className="w-fit" disabled={submit.isPending}>
          {submit.isPending ? <LoaderCircleIcon className="animate-spin" /> : <UndoIcon />}
          {t('checkIn')}
        </Button>
      </form>
    </Section>
  );
}

function ChargesPanel({ booking }: { booking: BookingDetail }) {
  const t = useTranslations();
  const editable = booking.status === 'returned';
  const [type, setType] = useState<'salik' | 'fine' | 'damage' | 'other'>('salik');
  const add = useBookingMutation(
    booking.id,
    (body: Record<string, unknown>) =>
      api<BookingDetail>(`/vendor/bookings/${booking.id}/charges`, { method: 'POST', body }),
    t('ops.chargeAdded'),
  );
  const remove = useBookingMutation(
    booking.id,
    (chargeId: string) =>
      api<BookingDetail>(`/vendor/bookings/${booking.id}/charges/${chargeId}`, {
        method: 'DELETE',
      }),
    t('common.updated'),
  );
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    add.mutate(
      {
        type,
        description: String(form.get('description') ?? '').trim(),
        amountFils: Math.round(Number(form.get('amount')) * 100),
        reference: String(form.get('reference') ?? '').trim() || null,
      },
      { onSuccess: () => formElement.reset() },
    );
  };
  return (
    <Section title={t('ops.chargesTitle')} icon={<WalletIcon className="size-5 text-primary" />}>
      <ChargesList
        charges={booking.charges}
        onVoid={editable ? (charge) => remove.mutate(charge.id) : undefined}
        busyId={remove.isPending ? (remove.variables ?? null) : null}
      />
      {editable && (
        <form
          onSubmit={onSubmit}
          className="grid gap-3 rounded-2xl bg-secondary/50 p-3 sm:grid-cols-[140px_1fr_120px_auto] sm:items-end"
        >
          <Field label={t('ops.type')} htmlFor="chargeType">
            <NativeSelect
              id="chargeType"
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
            >
              {(['salik', 'fine', 'damage', 'other'] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`chargeTypes.${value}`)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={t('ops.description')} htmlFor="description">
            <Input
              id="description"
              name="description"
              required
              minLength={2}
              placeholder={type === 'salik' ? 'Salik gate · Al Garhoud' : ''}
            />
          </Field>
          <Field label={t('ops.amount')} htmlFor="amount">
            <Input
              id="amount"
              name="amount"
              type="number"
              min={0.01}
              step={0.01}
              required
              inputMode="decimal"
            />
          </Field>
          <input type="hidden" name="reference" value="" />
          <Button type="submit" disabled={add.isPending}>
            {add.isPending ? <LoaderCircleIcon className="animate-spin" /> : <PlusIcon />}
            {t('ops.addCharge')}
          </Button>
        </form>
      )}
    </Section>
  );
}

function DamagePanel({ booking }: { booking: BookingDetail }) {
  const t = useTranslations('ops');
  const queryClient = useQueryClient();
  const reports = useDamageReports(booking.id);
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['vendor', 'damage', booking.id] });
    void queryClient.invalidateQueries({ queryKey: ['vendor', 'booking', booking.id] });
  };
  const run = useMutation({
    mutationFn: () =>
      api<DamageReport>(`/vendor/bookings/${booking.id}/damage-checks`, {
        method: 'POST',
        body: { demo: true },
      }),
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });
  const decide = useMutation({
    mutationFn: ({ finding, amountFils }: { finding: DamageFinding; amountFils: number | null }) =>
      amountFils === null
        ? api(`/vendor/damage-findings/${finding.id}/dismiss`, { method: 'POST' })
        : api(`/vendor/damage-findings/${finding.id}/confirm`, {
            method: 'POST',
            body: { amountFils },
          }),
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });
  const editable = booking.status === 'returned';
  const hasReports = (reports.data?.length ?? 0) > 0;

  return (
    <Section title={t('damageTitle')} icon={<ScanSearchIcon className="size-5 text-primary" />}>
      <p className="text-sm text-muted-foreground">{t('damageBody')}</p>
      {hasReports && (
        <DamageReports
          reports={reports.data ?? []}
          actions={
            editable
              ? {
                  onConfirm: (finding, amountFils) => decide.mutate({ finding, amountFils }),
                  onDismiss: (finding) => decide.mutate({ finding, amountFils: null }),
                  busyId: decide.isPending ? (decide.variables?.finding.id ?? null) : null,
                }
              : undefined
          }
        />
      )}
      {editable && !hasReports && (
        <Button
          className="w-fit"
          disabled={run.isPending || reports.isPending}
          onClick={() => run.mutate()}
        >
          {run.isPending ? <LoaderCircleIcon className="animate-spin" /> : <BotIcon />}
          {run.isPending ? t('running') : t('runDemo')}
        </Button>
      )}
    </Section>
  );
}

function SettlementPanel({ booking }: { booking: BookingDetail }) {
  const t = useTranslations();
  const locale = useLocale();
  const settle = useBookingMutation(
    booking.id,
    () => api<BookingDetail>(`/vendor/bookings/${booking.id}/settle`, { method: 'POST' }),
    t('ops.settled'),
  );
  const preview = booking.settlement;
  if (booking.status === 'settled') {
    return (
      <Section
        title={t('ops.settlementTitle')}
        icon={<WalletIcon className="size-5 text-success" />}
      >
        <p className="text-sm text-muted-foreground">
          {t('ops.settledSummary', {
            date: formatDate(booking.settledAt ?? booking.returnAt, locale, 'dateTime'),
          })}
        </p>
      </Section>
    );
  }
  if (!preview) return null;
  const pendingDamage = (booking.damageReports ?? []).some((report) =>
    report.findings.some((finding) => finding.status === 'suggested'),
  );
  const rows = [
    { label: t('ops.authorized'), value: preview.authorizedFils },
    { label: t('ops.deductions'), value: preview.deductionsFils },
    ...(preview.damageWaivedFils > 0
      ? [{ label: t('ops.waived'), value: -preview.damageWaivedFils }]
      : []),
    { label: t('ops.capture'), value: preview.captureFils, strong: true },
    { label: t('ops.release'), value: preview.releaseFils, strong: true },
    ...(preview.outstandingFils > 0
      ? [{ label: t('ops.outstanding'), value: preview.outstandingFils }]
      : []),
  ];
  return (
    <Section title={t('ops.settlementTitle')} icon={<WalletIcon className="size-5 text-primary" />}>
      <dl className="grid gap-2 text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className={cn('flex justify-between gap-3', row.strong && 'font-semibold')}
          >
            <dt className={cn(!row.strong && 'text-muted-foreground')}>{row.label}</dt>
            <dd className="tabular-nums">{formatAED(row.value, locale)}</dd>
          </div>
        ))}
      </dl>
      {pendingDamage && <Badge variant="warning">{t('ops.damagePending')}</Badge>}
      <Button
        size="lg"
        className="w-fit"
        disabled={settle.isPending}
        onClick={() => settle.mutate(undefined)}
      >
        {settle.isPending ? <LoaderCircleIcon className="animate-spin" /> : <WalletIcon />}
        {t('ops.settle')}
      </Button>
    </Section>
  );
}
