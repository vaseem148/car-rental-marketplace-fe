import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RequireRole } from '@/components/states/require-role';
import { TripsView } from '@/components/trips/trips-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/bookings'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'trips' });
  return { title: t('title') };
}

export default async function TripsPage({ params }: PageProps<'/[locale]/bookings'>) {
  await resolveLocale(params);
  return (
    <RequireRole roles={['customer']}>
      <TripsView />
    </RequireRole>
  );
}
