'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  BuildingIcon,
  CalendarRangeIcon,
  CarFrontIcon,
  CheckIcon,
  CoinsIcon,
  CogIcon,
  LandmarkIcon,
  ListChecksIcon,
  LoaderCircleIcon,
  ReceiptIcon,
  ScaleIcon,
  UsersIcon,
  XIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { BookingRow } from '@/components/booking/booking-row';
import { StatCard } from '@/components/charts/stat-card';
import { ErrorState, PageHeader, PageSpinner } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api/client';
import { formatAED, formatBps, formatDate, formatNumber } from '@/lib/format';
import { useMeta } from '@/lib/queries/catalog';
import {
  useAdminBookings,
  useAdminStats,
  useJobs,
  useMarketEvents,
  usePendingCars,
  usePendingVendors,
  usePlatformSettings,
  useTrialBalance,
} from '@/lib/queries/admin';

function useAdminAction(success: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (path: string) => api(path, { method: 'POST' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      toast.success(success);
    },
    onError: (error) => toast.error(error.message),
  });
}

export function AdminView() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const stats = useAdminStats();

  if (stats.isPending) return <PageSpinner />;
  if (stats.isError) {
    return (
      <div className="container-page py-16">
        <ErrorState title={t('title')} body={stats.error.message} />
      </div>
    );
  }
  const s = stats.data;
  return (
    <div className="container-page py-10">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        action={
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{t('aiStatus', { status: s.aiStatus })}</Badge>
            <Badge variant="outline">{t('payments', { provider: s.paymentProvider })}</Badge>
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={UsersIcon}
          label={t('stats.customers')}
          value={formatNumber(s.customers, locale)}
        />
        <StatCard
          icon={BuildingIcon}
          label={t('stats.vendors')}
          value={formatNumber(s.vendors.total, locale)}
          hint={t('pendingCount', { count: s.vendors.pending })}
          tone="accent"
        />
        <StatCard
          icon={CarFrontIcon}
          label={t('stats.cars')}
          value={formatNumber(s.cars.total, locale)}
          hint={t('pendingCount', { count: s.cars.pending })}
          tone="accent"
        />
        <StatCard
          icon={ReceiptIcon}
          label={t('stats.bookings')}
          value={formatNumber(s.bookings30D, locale)}
        />
        <StatCard
          icon={CoinsIcon}
          label={t('stats.gmv')}
          value={formatAED(s.gmv30DFils, locale)}
          tone="success"
        />
        <StatCard
          icon={LandmarkIcon}
          label={t('stats.commission')}
          value={formatAED(s.commission30DFils, locale)}
          tone="success"
        />
        <StatCard
          icon={ScaleIcon}
          label={t('stats.ledger')}
          value={s.ledgerBalanced ? t('balanced') : t('unbalanced')}
          tone={s.ledgerBalanced ? 'success' : 'warning'}
        />
        <StatCard
          icon={ListChecksIcon}
          label={t('stats.jobs')}
          value={formatNumber(s.jobsQueued, locale)}
          hint={t('queued', { queued: s.jobsQueued, dead: s.jobsDead })}
          tone={s.jobsDead > 0 ? 'warning' : 'primary'}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Approvals />
        <TrialBalancePanel />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <EventsPanel />
        <div className="grid content-start gap-4">
          <SettingsPanel />
          <JobsPanel />
        </div>
      </div>
      <RecentBookings />
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="grid content-start gap-4 rounded-3xl border bg-card p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function Approvals() {
  const t = useTranslations('admin');
  const tc = useTranslations('categories');
  const locale = useLocale();
  const { data: meta } = useMeta();
  const hubName = (code: string) => {
    const location = meta?.locations.find((item) => item.code === code);
    return location ? (locale === 'ar' ? location.nameAr : location.nameEn) : code;
  };
  const vendors = usePendingVendors();
  const cars = usePendingCars();
  const approve = useAdminAction(t('approved'));
  const reject = useAdminAction(t('rejectedToast'));
  const busy = approve.isPending || reject.isPending;
  const empty = vendors.data?.length === 0 && cars.data?.length === 0;

  return (
    <Panel title={t('approvals')} icon={<CheckIcon className="size-5 text-primary" />}>
      {(vendors.isPending || cars.isPending) && <Skeleton className="h-32" />}
      {empty && <p className="text-sm text-muted-foreground">{t('nothingPending')}</p>}
      {vendors.data && vendors.data.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs font-medium text-muted-foreground">{t('pendingVendors')}</p>
          {vendors.data.map((vendor) => (
            <Item
              key={vendor.id}
              title={vendor.name}
              subtitle={`${vendor.email ?? ''} · ${vendor.tradeLicenceNo ?? ''} · ${formatDate(vendor.createdAt, locale, 'dateShort')}`}
              actions={
                <>
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => approve.mutate(`/admin/vendors/${vendor.id}/approve`)}
                  >
                    <CheckIcon />
                    {t('approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => reject.mutate(`/admin/vendors/${vendor.id}/suspend`)}
                  >
                    <XIcon />
                    {t('reject')}
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}
      {cars.data && cars.data.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs font-medium text-muted-foreground">{t('pendingCars')}</p>
          {cars.data.map((car) => (
            <Item
              key={car.id}
              title={`${car.title} · ${formatAED(car.dailyRateFils, locale)}`}
              subtitle={`${car.vendorName} · ${hubName(car.locationCode)} · ${tc(car.category as 'economy')}`}
              actions={
                <>
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => approve.mutate(`/admin/cars/${car.id}/approve`)}
                  >
                    <CheckIcon />
                    {t('approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => reject.mutate(`/admin/cars/${car.id}/reject`)}
                  >
                    <XIcon />
                    {t('reject')}
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}
    </Panel>
  );
}

function Item({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex gap-1">{actions}</div>
    </div>
  );
}

function TrialBalancePanel() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const ledger = useTrialBalance();
  return (
    <Panel title={t('trialBalance')} icon={<ScaleIcon className="size-5 text-primary" />}>
      {ledger.data ? (
        <>
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="pb-2 text-start font-medium">{t('account')}</th>
                <th className="pb-2 text-end font-medium">{t('balance')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {ledger.data.balances.map((row) => (
                <tr key={row.account}>
                  <td className="py-2 font-mono text-xs">{row.account}</td>
                  <td
                    className={`py-2 text-end tabular-nums ${row.balanceFils < 0 ? 'text-muted-foreground' : ''}`}
                  >
                    {formatAED(row.balanceFils, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-semibold">
                <td className="pt-2">Σ</td>
                <td className="pt-2 text-end tabular-nums">
                  {formatAED(ledger.data.totalFils, locale)}
                </td>
              </tr>
            </tfoot>
          </table>
          <Badge variant={ledger.data.balanced ? 'success' : 'destructive'}>
            {ledger.data.balanced
              ? t('balanced')
              : t('unbalancedTx', { count: ledger.data.unbalancedTransactions })}
          </Badge>
        </>
      ) : (
        <Skeleton className="h-48" />
      )}
    </Panel>
  );
}

function EventsPanel() {
  const t = useTranslations();
  const locale = useLocale();
  const events = useMarketEvents();
  const upcoming = (events.data ?? []).filter(
    (event) => event.endsOn >= new Date().toISOString().slice(0, 10),
  );
  return (
    <Panel
      title={t('admin.marketEvents')}
      icon={<CalendarRangeIcon className="size-5 text-primary" />}
    >
      {!events.data ? (
        <Skeleton className="h-48" />
      ) : (
        <ul className="grid max-h-96 gap-2 overflow-y-auto pe-1">
          {upcoming.map((event) => (
            <li key={event.id} className="flex items-center gap-3 rounded-2xl border p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {locale === 'ar' ? event.nameAr : event.nameEn}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(event.startsOn, locale, 'dateShort')} –{' '}
                  {formatDate(event.endsOn, locale, 'date')}
                  {event.categories &&
                    ` · ${event.categories.map((code) => t(`categories.${code as 'economy'}`)).join(', ')}`}
                </p>
              </div>
              <Badge variant={event.upliftBps >= 0 ? 'success' : 'destructive'}>
                {formatBps(event.upliftBps, locale, { signed: true })}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function SettingsPanel() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const settings = usePlatformSettings();
  const save = useMutation({
    mutationFn: (commissionBps: number) =>
      api('/admin/settings', { method: 'PATCH', body: { commissionBps } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success(t('approved'));
    },
    onError: (error) => toast.error(error.message),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.mutate(Number(new FormData(event.currentTarget).get('commission')));
  };
  return (
    <Panel title={t('settings')} icon={<CogIcon className="size-5 text-primary" />}>
      {settings.data ? (
        <form onSubmit={submit} className="grid gap-2">
          <label htmlFor="commission" className="text-sm font-medium">
            {t('commissionLabel')}
          </label>
          <div className="flex gap-2">
            <Input
              id="commission"
              name="commission"
              type="number"
              min={0}
              max={3000}
              step={50}
              required
              defaultValue={settings.data.commissionBps}
            />
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <LoaderCircleIcon className="animate-spin" />}
              {tCommon('save')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t('commissionHint')}</p>
        </form>
      ) : (
        <Skeleton className="h-24" />
      )}
    </Panel>
  );
}

function JobsPanel() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const jobs = useJobs();
  return (
    <Panel title={t('jobs')} icon={<ListChecksIcon className="size-5 text-primary" />}>
      {!jobs.data ? (
        <Skeleton className="h-40" />
      ) : (
        <ul className="grid gap-2 text-sm">
          {jobs.data.map((job) => (
            <li key={job.id} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{job.kind}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatDate(job.runAt, locale, 'dateTime')}
              </span>
              <Badge
                variant={
                  job.status === 'done'
                    ? 'success'
                    : job.status === 'dead'
                      ? 'destructive'
                      : 'secondary'
                }
              >
                {job.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function RecentBookings() {
  const t = useTranslations('admin');
  const bookings = useAdminBookings();
  return (
    <section className="mt-6 grid gap-3">
      <h2 className="font-display text-lg font-semibold">{t('recentBookings')}</h2>
      {!bookings.data ? (
        <Skeleton className="h-48 rounded-3xl" />
      ) : (
        <div className="grid gap-3">
          {bookings.data.map((booking) => (
            <BookingRow key={booking.id} booking={booking} href={`/admin`} showCustomer />
          ))}
        </div>
      )}
    </section>
  );
}
