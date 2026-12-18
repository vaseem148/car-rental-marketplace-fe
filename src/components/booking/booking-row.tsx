'use client';

import { ArrowRightIcon, IdCardIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { CarImage } from '@/components/cars/car-image';
import { Link } from '@/i18n/navigation';
import type { BookingListItem } from '@/lib/api/types';
import { formatAED, formatDate } from '@/lib/format';
import { StatusBadge } from './status-badge';

/** One booking in a list: the customer's trips or the vendor's bookings. */
export function BookingRow({
  booking,
  href,
  showCustomer = false,
}: {
  booking: BookingListItem;
  href: string;
  showCustomer?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const hub = (location: BookingListItem['pickupLocation']) =>
    locale === 'ar' ? location.nameAr : location.nameEn;

  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-secondary/40"
    >
      <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl sm:w-32">
        <CarImage src={booking.car.image} alt={booking.car.title} sizes="128px" />
      </div>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-semibold">{booking.car.title}</p>
          <StatusBadge status={booking.status} />
          {booking.requiresLicenceReview && booking.status === 'confirmed' && showCustomer && (
            <Badge variant="warning">
              <IdCardIcon />
              {t('vendorBookings.licenceReview')}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatDate(booking.pickupAt, locale, 'dateTime')} →{' '}
          {formatDate(booking.returnAt, locale, 'dateTime')}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {showCustomer && booking.customer ? `${booking.customer.fullName} · ` : ''}
          {hub(booking.pickupLocation)} · {t('trips.ref', { ref: booking.reference })}
          {booking.car.plateCode ? ` · ${booking.car.plateCode}` : ''}
        </p>
      </div>
      <div className="hidden text-end sm:block">
        <p className="font-display font-bold tabular-nums">
          {formatAED(booking.totalFils, locale)}
        </p>
        <p className="text-xs text-muted-foreground">
          {t('common.days', { count: booking.rentalDays })}
        </p>
      </div>
      <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}
