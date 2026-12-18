'use client';

import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CalendarXIcon,
  CarFrontIcon,
  CheckIcon,
  CogIcon,
  DoorOpenIcon,
  FuelIcon,
  GaugeIcon,
  ShieldIcon,
  StarIcon,
  UserCheckIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { HubsMap } from '@/components/map';
import { EmptyState, ErrorState, PageSpinner } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { addDays, dubaiToday } from '@/lib/dubai-time';
import { formatAED, formatDate, formatNumber } from '@/lib/format';
import { useCar, useMeta, useReviews } from '@/lib/queries/catalog';
import { parseFilters } from '@/lib/search-params';
import { AvailabilityCalendar } from './availability-calendar';
import { BookingWidget, type Draft } from './booking-widget';
import { CarImage } from './car-image';

export function CarDetailView({ id }: { id: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const car = useCar(id);
  const { data: meta } = useMeta();
  const reviews = useReviews(id);
  const [awaitingReturn, setAwaitingReturn] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);

  if (car.isPending) return <PageSpinner />;
  if (car.isError) {
    return (
      <div className="container-page py-16">
        {car.error instanceof ApiError && car.error.status === 404 ? (
          <EmptyState
            icon={CalendarXIcon}
            title={t('car.notFound')}
            action={
              <Button asChild>
                <Link href="/cars">{t('nav.cars')}</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState title={t('common.errorTitle')} body={t('common.errorBody')} />
        )}
      </div>
    );
  }

  const data = car.data;
  const filters = parseFilters(new URLSearchParams(searchParams.toString()), dubaiToday());
  const current: Draft = draft ?? {
    pickupLocation: searchParams.get('location') ? filters.location : data.location.code,
    returnLocation: searchParams.get('location') ? filters.location : data.location.code,
    pickupDate: filters.pickupDate,
    pickupTime: filters.pickupTime,
    returnDate: filters.returnDate,
    returnTime: filters.returnTime,
    insurancePlan: 'standard',
    extras: {},
  };
  const update = (patch: Partial<Draft>) => {
    setAwaitingReturn(false);
    setDraft({ ...current, ...patch });
  };
  const pickDates = (start: string, end: string | null) => {
    setAwaitingReturn(end === null);
    setDraft({ ...current, pickupDate: start, returnDate: end ?? addDays(start, 1) });
  };

  const hub = locale === 'ar' ? data.location.nameAr : data.location.nameEn;
  const description =
    locale === 'ar' ? (data.descriptionAr ?? data.descriptionEn) : data.descriptionEn;
  const specs = [
    { icon: UsersIcon, label: t('car.seats'), value: data.seats },
    { icon: DoorOpenIcon, label: t('car.doors'), value: data.doors },
    {
      icon: CogIcon,
      label: t('car.transmission'),
      value: t(`transmission.${data.transmission as 'automatic'}`),
    },
    { icon: FuelIcon, label: t('car.fuel'), value: t(`fuel.${data.fuel as 'petrol'}`) },
  ];
  const policies = [
    {
      icon: GaugeIcon,
      text: t('car.includedKm', { km: formatNumber(data.includedKmPerDay, locale) }),
    },
    { icon: GaugeIcon, text: t('car.extraKm', { fee: formatAED(data.extraKmFeeFils, locale) }) },
    { icon: WalletIcon, text: t('car.deposit', { amount: formatAED(data.depositFils, locale) }) },
    { icon: ShieldIcon, text: t('car.excess', { amount: formatAED(data.excessFils, locale) }) },
    { icon: UserCheckIcon, text: t('car.minAge', { age: data.minDriverAge }) },
    {
      icon: CheckIcon,
      text: t('car.freeCancellation', { hours: meta?.freeCancellationHours ?? 48 }),
    },
    {
      icon: FuelIcon,
      text: t('car.fuelPolicy', { fee: formatAED(data.refuelFeePerEighthFils, locale) }),
    },
    { icon: WalletIcon, text: t('car.depositRelease', { days: meta?.depositReleaseDays ?? 21 }) },
  ];

  return (
    <div className="container-page py-8">
      <Button variant="ghost" size="sm" asChild className="-ms-2 mb-4">
        <Link href={{ pathname: '/cars', query: Object.fromEntries(searchParams.entries()) }}>
          <ArrowLeftIcon className="rtl:rotate-180" />
          {t('nav.cars')}
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="grid min-w-0 gap-8">
          <div className="grid gap-3">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border">
              <CarImage
                src={data.images[0]}
                alt={data.title}
                label={t(`categories.${data.category as 'economy'}`)}
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
              {data.photoIsRepresentative && (
                <Badge variant="glass" className="absolute end-3 bottom-3">
                  {t('common.representative')}
                </Badge>
              )}
            </div>
            {data.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {data.images.slice(1, 5).map((image) => (
                  <div
                    key={image}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl border"
                  >
                    <CarImage src={image} alt={data.title} sizes="200px" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{t(`categories.${data.category as 'economy'}`)}</Badge>
              <Badge variant="outline">{data.year}</Badge>
              {data.ratingAvg !== null && (
                <Badge variant="outline">
                  <StarIcon className="fill-amber-400 text-amber-400" />
                  {data.ratingAvg.toFixed(1)} · {t('car.reviewsCount', { count: data.reviewCount })}
                </Badge>
              )}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              {data.title}
            </h1>
            <p className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: data.vendor.brandColor }}
              />
              {data.vendor.name} · {hub}
            </p>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="grid gap-1 rounded-2xl border bg-card p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" />
                    {label}
                  </dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {description && <p className="leading-relaxed text-muted-foreground">{description}</p>}
          </div>

          {data.features.length > 0 && (
            <section className="grid gap-3">
              <h2 className="font-display text-xl font-semibold">{t('car.features')}</h2>
              <ul className="flex flex-wrap gap-2">
                {data.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-1.5 text-sm"
                  >
                    <BadgeCheckIcon className="size-3.5 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="grid gap-4 rounded-3xl border bg-card p-5">
            <h2 className="font-display text-xl font-semibold">{t('car.availability')}</h2>
            <AvailabilityCalendar
              carId={data.id}
              start={current.pickupDate}
              end={awaitingReturn ? null : current.returnDate}
              onChange={pickDates}
            />
          </section>

          <section className="grid gap-3">
            <h2 className="font-display text-xl font-semibold">{t('car.policies')}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {policies.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-start gap-2.5 rounded-2xl border bg-card p-3 text-sm"
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {text}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="grid content-start gap-3 rounded-3xl border bg-card p-5">
              <h2 className="text-sm font-medium text-muted-foreground">{t('car.vendor')}</h2>
              <div className="flex items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-2xl text-white"
                  style={{ backgroundColor: data.vendor.brandColor }}
                >
                  <CarFrontIcon className="size-5" />
                </span>
                <div>
                  <p className="font-display font-semibold">{data.vendor.name}</p>
                  {data.vendor.tagline && (
                    <p className="text-sm text-muted-foreground">{data.vendor.tagline}</p>
                  )}
                </div>
              </div>
              <p className="text-sm">
                <span className="text-muted-foreground">{t('car.location')}: </span>
                {hub}
              </p>
            </div>
            <div className="h-56 overflow-hidden rounded-3xl border" dir="ltr">
              {meta && (
                <HubsMap
                  locations={meta.locations}
                  locale={locale}
                  highlight={data.location.code}
                />
              )}
            </div>
          </section>

          <section className="grid gap-4">
            <h2 className="font-display text-xl font-semibold">{t('car.reviews')}</h2>
            {reviews.data && reviews.data.length === 0 && (
              <p className="text-sm text-muted-foreground">{t('car.noReviewsYet')}</p>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              {reviews.data?.map((review) => (
                <article key={review.id} className="grid gap-2 rounded-2xl border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{review.author}</p>
                    <span className="flex" aria-label={`${review.rating}/5`}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <StarIcon
                          key={index}
                          className={
                            index < review.rating
                              ? 'size-3.5 fill-amber-400 text-amber-400'
                              : 'size-3.5 text-muted-foreground/30'
                          }
                        />
                      ))}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt, locale)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingWidget car={data} meta={meta} draft={current} onChange={update} />
        </aside>
      </div>
    </div>
  );
}
