import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CarDetailView } from '@/components/cars/car-detail-view';
import { PageSpinner } from '@/components/states/states';
import { resolveLocale } from '@/i18n/params';

export default async function CarPage({ params }: PageProps<'/[locale]/cars/[id]'>) {
  await resolveLocale(params);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return (
    <Suspense fallback={<PageSpinner />}>
      <CarDetailView id={id} />
    </Suspense>
  );
}
