'use client';

import { SearchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type FormEvent } from 'react';
import { BookingRow } from '@/components/booking/booking-row';
import { EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useVendorBookings } from '@/lib/queries/vendor';

const FILTERS = ['all', 'confirmed', 'picked_up', 'returned', 'settled', 'cancelled'] as const;
type Filter = (typeof FILTERS)[number];

export function VendorBookingsView() {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const status = (FILTERS as readonly string[]).includes(searchParams.get('status') ?? '')
    ? (searchParams.get('status') as Filter)
    : 'all';
  const q = searchParams.get('q') ?? '';
  const bookings = useVendorBookings({
    status: status === 'all' ? undefined : status,
    q: q || undefined,
  });

  const navigate = (next: { status?: Filter; q?: string }) => {
    const query: Record<string, string> = {};
    const nextStatus = next.status ?? status;
    const nextQ = next.q ?? q;
    if (nextStatus !== 'all') query.status = nextStatus;
    if (nextQ) query.q = nextQ;
    router.replace({ pathname, query }, { scroll: false });
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate({ q: String(new FormData(event.currentTarget).get('q') ?? '').trim() });
  };

  return (
    <div className="container-page py-10">
      <PageHeader title={t('vendorBookings.title')} subtitle={t('vendorBookings.subtitle')} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Segmented
          label={t('vendorBookings.title')}
          value={status}
          onChange={(value) => navigate({ status: value })}
          options={FILTERS.map((filter) => ({
            value: filter,
            label: t(`vendorBookings.filters.${filter}`),
          }))}
        />
        <form onSubmit={submit} className="relative w-full sm:ms-auto sm:w-72">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={q}
            name="q"
            defaultValue={q}
            placeholder={t('vendorBookings.searchPlaceholder')}
            aria-label={t('vendorBookings.searchPlaceholder')}
            className="ps-9"
          />
        </form>
      </div>
      {bookings.isPending ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : bookings.isError ? (
        <ErrorState title={t('common.errorTitle')} body={bookings.error.message} />
      ) : bookings.data.length === 0 ? (
        <EmptyState title={t('vendorBookings.empty')} />
      ) : (
        <div className="grid gap-3">
          {bookings.data.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              href={`/vendor/bookings/${booking.id}`}
              showCustomer
            />
          ))}
        </div>
      )}
    </div>
  );
}
