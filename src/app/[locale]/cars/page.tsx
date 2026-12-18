import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { SearchView } from '@/components/search/search-view';
import { PageSpinner } from '@/components/states/states';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({ params }: PageProps<'/[locale]/cars'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'search' });
  return { title: t('title') };
}

export default async function CarsPage({ params }: PageProps<'/[locale]/cars'>) {
  await resolveLocale(params);
  return (
    <Suspense fallback={<PageSpinner />}>
      <SearchView />
    </Suspense>
  );
}
