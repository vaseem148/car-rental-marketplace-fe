import { PricingView } from '@/components/vendor/pricing-view';
import { resolveLocale } from '@/i18n/params';

export default async function PricingPage({ params }: PageProps<'/[locale]/vendor/pricing'>) {
  await resolveLocale(params);
  return <PricingView />;
}
