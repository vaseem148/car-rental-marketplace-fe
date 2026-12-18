import { RequireRole } from '@/components/states/require-role';
import { TripDetailView } from '@/components/trips/trip-detail-view';
import { resolveLocale } from '@/i18n/params';

export default async function TripPage({ params }: PageProps<'/[locale]/bookings/[id]'>) {
  await resolveLocale(params);
  const { id } = await params;
  return (
    <RequireRole roles={['customer']}>
      <TripDetailView id={id} />
    </RequireRole>
  );
}
