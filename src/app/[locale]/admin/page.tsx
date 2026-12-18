import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminView } from '@/components/admin/admin-view';
import { RequireRole } from '@/components/states/require-role';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/admin'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: t('title') };
}

export default async function AdminPage({ params }: PageProps<'/[locale]/admin'>) {
  await resolveLocale(params);
  return (
    <RequireRole roles={['admin']}>
      <AdminView />
    </RequireRole>
  );
}
