'use client';

import { CogIcon, FuelIcon, MapPinIcon, StarIcon, UsersIcon, ZapIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';
import type { CarSummary } from '@/lib/api/types';
import { formatAED } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CarImage } from './car-image';

export function CarCard({
  car,
  query,
  priority = false,
}: {
  car: CarSummary;
  query?: Record<string, string>;
  priority?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const price = car.price ?? null;
  const hub = locale === 'ar' ? car.location.nameAr : car.location.nameEn;

  return (
    <Link
      href={{ pathname: `/cars/${car.id}`, query }}
      className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_40px_-20px] hover:shadow-primary/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <CarImage
          src={car.images[0]}
          alt={car.title}
          label={t(`categories.${car.category as 'economy'}`)}
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <Badge variant="glass">{t(`categories.${car.category as 'economy'}`)}</Badge>
          {price?.dynamic && (
            <Badge variant="glass" className="text-amber-200">
              <ZapIcon />
              {t('car.eventPricing')}
            </Badge>
          )}
        </div>
        {car.photoIsRepresentative && (
          <span className="absolute end-3 bottom-2 text-[10px] font-medium text-white/80 drop-shadow">
            {t('common.representative')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg leading-tight font-semibold">
              {car.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: car.vendor.brandColor }}
                aria-hidden
              />
              <span className="truncate">{car.vendor.name}</span>
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-secondary px-2 py-1 text-xs font-semibold tabular-nums">
            <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
            {car.ratingAvg ? car.ratingAvg.toFixed(1) : t('car.noReviews')}
          </span>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <UsersIcon className="size-3.5" />
            {t('common.seats', { count: car.seats })}
          </li>
          <li className="flex items-center gap-1.5">
            <CogIcon className="size-3.5" />
            {t(`transmission.${car.transmission as 'automatic'}`)}
          </li>
          <li className="flex items-center gap-1.5">
            <FuelIcon className="size-3.5" />
            {t(`fuel.${car.fuel as 'petrol'}`)}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPinIcon className="size-3.5" />
            {hub}
          </li>
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3">
          {price ? (
            <div>
              <p className="font-display text-xl font-bold tabular-nums">
                {formatAED(price.totalFils, locale)}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('car.totalFor', { days: price.rentalDays })}
              </p>
            </div>
          ) : (
            <p className="font-display text-xl font-bold tabular-nums">
              {formatAED(car.dailyRateFils, locale)}
              <span className="text-sm font-normal text-muted-foreground">
                {t('common.perDay')}
              </span>
            </p>
          )}
          <div className="text-end text-xs">
            {price && (
              <p className="text-muted-foreground tabular-nums">
                {t('car.avgPerDay', { price: formatAED(price.averageDailyFils, locale) })}
              </p>
            )}
            {price && price.savingsFils > 0 && (
              <p className={cn('font-semibold text-success')}>
                {t('car.save', { amount: formatAED(price.savingsFils, locale) })}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
