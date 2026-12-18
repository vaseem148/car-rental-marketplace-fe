import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { VendorOverview } from '@/components/vendor/vendor-overview';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/vendor'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('overview') };
}

export default async function VendorPage({ params }: PageProps<'/[locale]/vendor'>) {
  await resolveLocale(params);
  return <VendorOverview />;
}
