import { FleetView } from '@/components/vendor/fleet-view';
import { resolveLocale } from '@/i18n/params';

export default async function FleetPage({ params }: PageProps<'/[locale]/vendor/fleet'>) {
  await resolveLocale(params);
  return <FleetView />;
}
