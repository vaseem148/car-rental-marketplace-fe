import { Suspense } from 'react';
import { PageSpinner } from '@/components/states/states';
import { VendorBookingsView } from '@/components/vendor/vendor-bookings-view';
import { resolveLocale } from '@/i18n/params';

export default async function VendorBookingsPage({
  params,
}: PageProps<'/[locale]/vendor/bookings'>) {
  await resolveLocale(params);
  return (
    <Suspense fallback={<PageSpinner />}>
      <VendorBookingsView />
    </Suspense>
  );
}
