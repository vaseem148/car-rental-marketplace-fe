'use client';

import { CalendarCheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { BookingRow } from '@/components/booking/booking-row';
import { EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { useMyBookings } from '@/lib/queries/bookings';

const TABS = {
  upcoming: ['pending', 'confirmed'],
  active: ['picked_up'],
  past: ['returned', 'settled'],
  cancelled: ['cancelled', 'expired'],
} as const;
type Tab = keyof typeof TABS;

export function TripsView() {
  const t = useTranslations('trips');
  const tc = useTranslations('common');
  const { data, isPending, isError, refetch } = useMyBookings();
  const [tab, setTab] = useState<Tab>('upcoming');

  const counts = Object.fromEntries(
    (Object.keys(TABS) as Tab[]).map((key) => [
      key,
      data?.filter((booking) => (TABS[key] as readonly string[]).includes(booking.status)).length ??
        0,
    ]),
  ) as Record<Tab, number>;
  const visible = (data ?? [])
    .filter((booking) => (TABS[tab] as readonly string[]).includes(booking.status))
    .sort((a, b) =>
      tab === 'upcoming'
        ? a.pickupAt.localeCompare(b.pickupAt)
        : b.pickupAt.localeCompare(a.pickupAt),
    );

  return (
    <div className="container-page py-10">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Segmented
        label={t('title')}
        value={tab}
        onChange={setTab}
        className="mb-6 max-w-2xl"
        options={(Object.keys(TABS) as Tab[]).map((key) => ({
          value: key,
          label: t(`tabs.${key}`),
          hint: data ? String(counts[key]) : undefined,
        }))}
      />
      {isPending ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title={tc('errorTitle')}
          body={tc('errorBody')}
          action={
            <Button variant="outline" onClick={() => void refetch()}>
              {tc('retry')}
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={CalendarCheckIcon}
          title={t('emptyTitle')}
          body={t('emptyBody')}
          action={
            <Button asChild>
              <Link href="/cars">{t('emptyCta')}</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3">
          {visible.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              href={
                booking.status === 'pending' ? `/checkout/${booking.id}` : `/bookings/${booking.id}`
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
