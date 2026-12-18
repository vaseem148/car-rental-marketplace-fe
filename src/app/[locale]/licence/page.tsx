import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { LicenceView } from '@/components/licence/licence-view';
import { RequireRole } from '@/components/states/require-role';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/licence'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'licence' });
  return { title: t('title') };
}

export default async function LicencePage({ params }: PageProps<'/[locale]/licence'>) {
  await resolveLocale(params);
  return (
    <RequireRole roles={['customer']}>
      <Suspense>
        <LicenceView />
      </Suspense>
    </RequireRole>
  );
}
