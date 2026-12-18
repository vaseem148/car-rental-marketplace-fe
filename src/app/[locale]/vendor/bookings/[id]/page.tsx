import { BookingOpsView } from '@/components/vendor/booking-ops-view';
import { resolveLocale } from '@/i18n/params';

export default async function VendorBookingPage({
  params,
}: PageProps<'/[locale]/vendor/bookings/[id]'>) {
  await resolveLocale(params);
  const { id } = await params;
  return <BookingOpsView id={id} />;
}
