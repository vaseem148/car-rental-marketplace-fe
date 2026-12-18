'use client';

import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useMemo } from 'react';
import { CarCard } from '@/components/cars/car-card';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useCarSearch } from '@/lib/queries/catalog';
import { dubaiToday } from '@/lib/dubai-time';
import {
  type CarFilters,
  parseFilters,
  SORTS,
  toApiQuery,
  toSearchQuery,
} from '@/lib/search-params';
import { cn } from '@/lib/utils';
import { TripSearchForm } from './trip-search-form';

const PAGE_SIZE = 12;

export function SearchView() {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(searchParams.toString()), dubaiToday()),
    [searchParams],
  );
  const { data, isPending, isError, isFetching, refetch } = useCarSearch(
    toApiQuery(filters, PAGE_SIZE),
  );

  const apply = (patch: Partial<CarFilters>) =>
    router.replace(
      { pathname, query: toSearchQuery({ ...filters, page: 1, ...patch }) },
      { scroll: false },
    );

  const trip = {
    location: filters.location,
    pickupDate: filters.pickupDate,
    pickupTime: filters.pickupTime,
    returnDate: filters.returnDate,
    returnTime: filters.returnTime,
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const totalCount = data?.categoryCounts.reduce((sum, facet) => sum + facet.count, 0) ?? 0;

  const submitKeyword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q');
    apply({ q: typeof value === 'string' ? value.trim() : '' });
  };

  return (
    <div className="container-page py-8">
      <h1 className="sr-only">{t('search.title')}</h1>
      <TripSearchForm
        key={JSON.stringify(trip)}
        initial={trip}
        submitLabel={t('search.update')}
        onSearch={(next) => apply(next)}
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <SlidersHorizontalIcon className="size-4 text-muted-foreground" />
        <Chip active={!filters.category} onClick={() => apply({ category: null })}>
          {t('search.allCategories')}
          <Count value={totalCount} />
        </Chip>
        {data?.categoryCounts.map((facet) => (
          <Chip
            key={facet.code}
            active={filters.category === facet.code}
            onClick={() => apply({ category: facet.code as CarFilters['category'] })}
          >
            {t(`categories.${facet.code as 'economy'}`)}
            <Count value={facet.count} />
          </Chip>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form onSubmit={submitKeyword} className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={filters.q}
            name="q"
            defaultValue={filters.q}
            placeholder={t('search.keyword')}
            aria-label={t('search.keyword')}
            className="ps-9"
          />
        </form>
        <NativeSelect
          aria-label={t('search.transmission')}
          value={filters.transmission ?? ''}
          onChange={(event) =>
            apply({ transmission: (event.target.value || null) as CarFilters['transmission'] })
          }
          className="w-auto"
        >
          <option value="">
            {t('search.transmission')}: {t('search.any')}
          </option>
          <option value="automatic">{t('transmission.automatic')}</option>
          <option value="manual">{t('transmission.manual')}</option>
        </NativeSelect>
        <NativeSelect
          aria-label={t('search.seats')}
          value={filters.seats ?? ''}
          onChange={(event) => apply({ seats: Number(event.target.value) || null })}
          className="w-auto"
        >
          <option value="">
            {t('search.seats')}: {t('search.any')}
          </option>
          {[4, 5, 7].map((count) => (
            <option key={count} value={count}>
              {t('search.seatsAtLeast', { count })}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t('search.sort')}
          value={filters.sort}
          onChange={(event) => apply({ sort: event.target.value as CarFilters['sort'] })}
          className="w-auto sm:ms-auto"
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(`search.sorts.${sort}`)}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="mt-8">
        {isPending ? (
          <CardGridSkeleton />
        ) : isError ? (
          <ErrorState
            title={t('common.errorTitle')}
            body={t('common.errorBody')}
            action={
              <Button variant="outline" onClick={() => void refetch()}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : data.items.length === 0 ? (
          <EmptyState
            title={t('search.emptyTitle')}
            body={t('search.emptyBody')}
            action={
              <Button
                variant="outline"
                onClick={() =>
                  apply({
                    category: null,
                    transmission: null,
                    seats: null,
                    q: '',
                    sort: 'recommended',
                  })
                }
              >
                {t('search.clearFilters')}
              </Button>
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {t('search.results', { count: data.total, days: data.rentalDays ?? 1 })}
            </p>
            <div
              className={cn(
                'grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
                isFetching && 'opacity-60',
              )}
            >
              {data.items.map((car, index) => (
                <CarCard key={car.id} car={car} query={trip} priority={index < 3} />
              ))}
            </div>
            {pages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-3" aria-label="pagination">
                <Button
                  variant="outline"
                  disabled={filters.page <= 1}
                  onClick={() => apply({ page: filters.page - 1 })}
                >
                  <ChevronLeftIcon className="rtl:rotate-180" />
                  {t('search.previous')}
                </Button>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {t('search.page', { page: filters.page, pages })}
                </span>
                <Button
                  variant="outline"
                  disabled={filters.page >= pages}
                  onClick={() => apply({ page: filters.page + 1 })}
                >
                  {t('search.next')}
                  <ChevronRightIcon className="rtl:rotate-180" />
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-medium transition-colors hover:border-primary/40',
        active && 'border-primary bg-primary text-primary-foreground hover:border-primary',
      )}
    >
      {children}
    </button>
  );
}

function Count({ value }: { value: number }) {
  return <span className="text-xs tabular-nums opacity-70">{value}</span>;
}
