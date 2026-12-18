'use client';

import {
  CalendarClockIcon,
  CarFrontIcon,
  CoinsIcon,
  GaugeIcon,
  KeyRoundIcon,
  LandmarkIcon,
  SparklesIcon,
  WalletIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { RevenueChart, UtilisationChart } from '@/components/charts/charts';
import { StatCard } from '@/components/charts/stat-card';
import { CarImage } from '@/components/cars/car-image';
import { ErrorState, PageHeader, PageSpinner } from '@/components/states/states';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { BookingListItem } from '@/lib/api/types';
import { useAuth } from '@/lib/auth/auth-provider';
import { formatAED, formatBps, formatDate, formatNumber, humanize } from '@/lib/format';
import { useAnalytics, useDashboard, useEarnings } from '@/lib/queries/vendor';

export function VendorOverview() {
  const t = useTranslations();
  const locale = useLocale();
  const { user } = useAuth();
  const dashboard = useDashboard();
  const analytics = useAnalytics(90);
  const earnings = useEarnings();

  if (dashboard.isPending) return <PageSpinner />;
  if (dashboard.isError) {
    return (
      <div className="container-page py-16">
        <ErrorState title={t('common.errorTitle')} body={dashboard.error.message} />
      </div>
    );
  }
  const { stats, vendor } = dashboard.data;
  const firstName = user?.fullName.split(' ')[0] ?? '';

  return (
    <div className="container-page py-10">
      <PageHeader
        title={t('vendor.overviewTitle', { name: firstName })}
        subtitle={t('vendor.overviewSubtitle', { vendor: vendor.name })}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={CarFrontIcon}
          label={t('vendor.stats.activeCars')}
          value={formatNumber(stats.activeCars, locale)}
        />
        <StatCard
          icon={KeyRoundIcon}
          label={t('vendor.stats.carsOut')}
          value={formatNumber(stats.carsOutNow, locale)}
          tone="accent"
        />
        <StatCard
          icon={GaugeIcon}
          label={t('vendor.stats.utilisation')}
          value={formatBps(stats.utilisation30DBps, locale)}
          tone="success"
        />
        <StatCard
          icon={CoinsIcon}
          label={t('vendor.stats.revenue')}
          value={formatAED(stats.revenue30DFils, locale)}
        />
        <StatCard
          icon={LandmarkIcon}
          label={t('vendor.stats.balance')}
          value={formatAED(stats.earningsBalanceFils, locale)}
          tone="success"
        />
        <StatCard
          icon={SparklesIcon}
          label={t('vendor.stats.suggestions')}
          value={
            <Link href="/vendor/pricing" className="hover:text-primary">
              {formatNumber(stats.pendingSuggestions, locale)}
            </Link>
          }
          tone="warning"
        />
        <StatCard
          icon={WalletIcon}
          label={t('vendor.stats.toSettle')}
          value={
            <Link
              href={{ pathname: '/vendor/bookings', query: { status: 'returned' } }}
              className="hover:text-primary"
            >
              {formatNumber(stats.depositsToSettle, locale)}
            </Link>
          }
          tone="warning"
        />
        <StatCard
          icon={CalendarClockIcon}
          label={t('vendor.stats.upcoming')}
          value={formatNumber(stats.upcoming7D, locale)}
          tone="accent"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Agenda
          title={t('vendor.todayPickups')}
          bookings={dashboard.data.todayPickups}
          when="pickupAt"
        />
        <Agenda
          title={t('vendor.todayReturns')}
          bookings={dashboard.data.todayReturns}
          when="returnAt"
        />
        <Agenda title={t('vendor.toSettle')} bookings={dashboard.data.toSettle} when="returnAt" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title={t('vendor.utilisationChart')}>
          {analytics.data ? (
            <UtilisationChart points={analytics.data.utilisation} />
          ) : (
            <Skeleton className="h-64" />
          )}
        </Panel>
        <Panel title={t('vendor.revenueChart')}>
          {analytics.data ? (
            <RevenueChart points={analytics.data.revenue} />
          ) : (
            <Skeleton className="h-64" />
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr_1.2fr]">
        <Panel title={t('vendor.categoriesTitle')}>
          <ul className="grid gap-3">
            {analytics.data?.categories.map((category) => (
              <li key={category.category} className="grid gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {t(`categories.${category.category as 'economy'}`)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatBps(category.utilisationBps, locale)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${category.utilisationBps / 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={t('vendor.topCars')}>
          <ul className="grid gap-3">
            {analytics.data?.topCars.map((car) => (
              <li key={car.carId} className="flex items-center gap-3">
                <div className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg">
                  <CarImage src={car.image} alt={car.title} sizes="56px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{car.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('vendor.bookingsCount', { count: car.bookings })}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatAED(car.revenueFils, locale)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title={t('vendor.earnings')}
          aside={
            earnings.data && (
              <span className="text-xs text-muted-foreground">
                {t('vendor.commission', { rate: formatBps(earnings.data.commissionBps, locale) })}
              </span>
            )
          }
        >
          {earnings.data ? (
            <div className="grid gap-3">
              <p className="font-display text-3xl font-bold tabular-nums">
                {formatAED(earnings.data.balanceFils, locale)}
              </p>
              <ul className="grid max-h-64 gap-2 overflow-y-auto pe-1 text-sm">
                {earnings.data.lines.slice(0, 12).map((line, index) => (
                  <li
                    key={`${line.createdAt}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{humanize(line.kind)}</span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDate(line.createdAt, locale, 'dateShort')}
                        {line.bookingReference ? ` · ${line.bookingReference}` : ''}
                      </span>
                    </span>
                    <span
                      className={`font-medium tabular-nums ${line.amountFils < 0 ? 'text-destructive' : 'text-success'}`}
                    >
                      {line.amountFils > 0 ? '+' : ''}
                      {formatAED(line.amountFils, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Skeleton className="h-48" />
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid content-start gap-4 rounded-3xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Agenda({
  title,
  bookings,
  when,
}: {
  title: string;
  bookings: BookingListItem[];
  when: 'pickupAt' | 'returnAt';
}) {
  const t = useTranslations('vendor');
  const locale = useLocale();
  return (
    <Panel
      title={title}
      aside={<span className="text-sm text-muted-foreground tabular-nums">{bookings.length}</span>}
    >
      {bookings.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('nothing')}</p>
      ) : (
        <ul className="grid gap-2">
          {bookings.slice(0, 5).map((booking) => (
            <li key={booking.id}>
              <Link
                href={`/vendor/bookings/${booking.id}`}
                className="flex items-center gap-3 rounded-2xl border p-2.5 transition-colors hover:border-primary/40 hover:bg-secondary/50"
              >
                <span className="rounded-lg bg-primary/12 px-2 py-1 text-xs font-semibold text-primary tabular-nums">
                  {formatDate(
                    booking[when],
                    locale,
                    when === 'pickupAt' && booking.status !== 'returned' ? 'time' : 'dateShort',
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{booking.car.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {booking.customer?.fullName} · {booking.reference}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
