'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeftIcon, ChevronRightIcon, LoaderCircleIcon, WrenchIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { CarImage } from '@/components/cars/car-image';
import { ErrorState, PageHeader } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import type { TimelineBlock, TimelineCar } from '@/lib/api/types';
import { addDays, dateRange, dubaiToday, toApiDateTime } from '@/lib/dubai-time';
import { formatAED, formatDate, formatNumber } from '@/lib/format';
import { useTimeline, useVendorCars } from '@/lib/queries/vendor';
import { cn } from '@/lib/utils';

const DAYS = 14;
const DAY_MS = 86_400_000;

export function FleetView() {
  const t = useTranslations('fleet');
  const [tab, setTab] = useState<'timeline' | 'cars'>('timeline');
  return (
    <div className="container-page py-10">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Segmented
        label={t('title')}
        value={tab}
        onChange={setTab}
        className="mb-6 max-w-xs"
        options={[
          { value: 'timeline', label: t('timeline') },
          { value: 'cars', label: t('cars') },
        ]}
      />
      {tab === 'timeline' ? <Timeline /> : <CarsTable />}
    </div>
  );
}

function Timeline() {
  const t = useTranslations();
  const locale = useLocale();
  const today = dubaiToday();
  const [start, setStart] = useState(() => addDays(today, -2));
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [now] = useState(() => Date.now());
  const timeline = useTimeline(start, DAYS);
  const days = dateRange(start, addDays(start, DAYS - 1));
  const rangeStart = Date.parse(`${start}T00:00:00+04:00`);
  const nowShare = ((now - rangeStart) / (DAYS * DAY_MS)) * 100;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeftIcon className="rtl:rotate-180" />
          {t('fleet.earlier')}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setStart(addDays(today, -2))}>
          {t('fleet.today')}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setStart(addDays(start, 7))}>
          {t('fleet.later')}
          <ChevronRightIcon className="rtl:rotate-180" />
        </Button>
        <ul className="ms-auto flex flex-wrap gap-3 text-xs text-muted-foreground">
          <LegendItem className="bg-amber-400" label={t('fleet.legend.hold')} />
          <LegendItem className="bg-primary" label={t('fleet.legend.booked')} />
          <LegendItem
            className="bg-muted-foreground/30 bg-stripes text-muted-foreground"
            label={t('fleet.legend.maintenance')}
          />
        </ul>
        <Button size="sm" onClick={() => setMaintenanceOpen(true)} disabled={!timeline.data}>
          <WrenchIcon />
          {t('fleet.addMaintenance')}
        </Button>
      </div>

      {timeline.isError ? (
        <ErrorState title={t('common.errorTitle')} body={timeline.error.message} />
      ) : !timeline.data ? (
        <Skeleton className="h-[480px] rounded-3xl" />
      ) : (
        <div
          className={cn(
            'overflow-x-auto rounded-3xl border bg-card',
            timeline.isFetching && 'opacity-70',
          )}
        >
          <div className="min-w-[960px]">
            <div className="grid grid-cols-[200px_1fr] border-b">
              <div className="sticky start-0 z-10 bg-card" />
              <div
                className="grid"
                style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0, 1fr))` }}
              >
                {days.map((day) => (
                  <div
                    key={day}
                    className={cn(
                      'border-s px-1 py-2 text-center text-xs',
                      day === today && 'bg-primary/10 font-semibold text-primary',
                    )}
                  >
                    <span className="block text-muted-foreground">
                      {formatDate(day, locale, 'weekday').split(' ')[0]}
                    </span>
                    <span className="tabular-nums">
                      {formatNumber(Number(day.slice(8)), locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {timeline.data.cars.map((car) => (
              <Row key={car.id} car={car} rangeStart={rangeStart} nowShare={nowShare} />
            ))}
          </div>
        </div>
      )}

      {timeline.data && (
        <MaintenanceDialog
          open={maintenanceOpen}
          onOpenChange={setMaintenanceOpen}
          cars={timeline.data.cars}
          defaultDate={addDays(today, 1)}
        />
      )}
    </div>
  );
}

function Row({
  car,
  rangeStart,
  nowShare,
}: {
  car: TimelineCar;
  rangeStart: number;
  nowShare: number;
}) {
  return (
    <div className="grid grid-cols-[200px_1fr] border-b last:border-b-0">
      <div className="sticky start-0 z-10 flex items-center gap-2 border-e bg-card px-3 py-2">
        <div className="relative aspect-[4/3] w-11 shrink-0 overflow-hidden rounded-md">
          <CarImage src={car.image} alt={car.title} sizes="44px" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{car.title}</p>
          <p className="truncate text-[11px] text-muted-foreground" dir="ltr">
            {car.plateCode}
          </p>
        </div>
      </div>
      <div
        className="relative h-14"
        style={{
          backgroundImage: 'linear-gradient(to right, var(--border) 1px, transparent 1px)',
          backgroundSize: `calc(100% / ${DAYS}) 100%`,
        }}
      >
        {nowShare > 0 && nowShare < 100 && (
          <span
            className="absolute inset-y-0 z-[1] w-0.5 bg-destructive/70"
            style={{ insetInlineStart: `${nowShare}%` }}
          />
        )}
        {car.blocks.map((block) => (
          <Block key={block.id} block={block} rangeStart={rangeStart} />
        ))}
      </div>
    </div>
  );
}

function Block({ block, rangeStart }: { block: TimelineBlock; rangeStart: number }) {
  const t = useTranslations('fleet');
  const queryClient = useQueryClient();
  const span = DAYS * DAY_MS;
  const from = Math.max(0, (Date.parse(block.start) - rangeStart) / span);
  const to = Math.min(1, (Date.parse(block.end) - rangeStart) / span);
  const remove = useMutation({
    mutationFn: () => api(`/vendor/maintenance/${block.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vendor', 'timeline'] });
      toast.success(t('maintenanceRemoved'));
    },
    onError: (error) => toast.error(error.message),
  });
  if (to <= 0 || from >= 1) return null;

  const style = { insetInlineStart: `${from * 100}%`, width: `${(to - from) * 100}%` };
  const base =
    'absolute top-2 bottom-2 z-[2] flex items-center overflow-hidden rounded-lg px-2 text-[11px] font-medium whitespace-nowrap shadow-sm transition-transform hover:z-[3] hover:scale-y-110';
  if (block.status === 'maintenance') {
    return (
      <button
        type="button"
        style={style}
        title={`${block.note ?? ''} · ${t('remove')}`}
        disabled={remove.isPending}
        onClick={() => remove.mutate()}
        className={cn(base, 'cursor-pointer bg-muted bg-stripes text-muted-foreground')}
      >
        <WrenchIcon className="me-1 size-3 shrink-0" />
        {block.note}
      </button>
    );
  }
  const live = block.bookingStatus === 'picked_up';
  return (
    <Link
      href={`/vendor/bookings/${block.bookingId}`}
      style={style}
      title={`${block.reference} · ${block.customerName ?? ''}`}
      className={cn(
        base,
        block.status === 'hold'
          ? 'bg-amber-400 text-amber-950'
          : live
            ? 'bg-gradient-to-r from-primary to-cyan-500 text-white'
            : 'bg-primary text-primary-foreground',
      )}
    >
      {block.customerName ?? block.reference}
    </Link>
  );
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={cn('h-2.5 w-5 rounded', className)} />
      {label}
    </li>
  );
}

function MaintenanceDialog({
  open,
  onOpenChange,
  cars,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cars: TimelineCar[];
  defaultDate: string;
}) {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const add = useMutation({
    mutationFn: (input: { carId: number; start: string; end: string; note: string }) =>
      api(`/vendor/cars/${input.carId}/maintenance`, {
        method: 'POST',
        body: { start: input.start, end: input.end, note: input.note },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vendor', 'timeline'] });
      toast.success(t('fleet.maintenanceAdded'));
      onOpenChange(false);
    },
    onError: (error) => toast.error(error.message),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? '');
    add.mutate({
      carId: Number(value('car')),
      start: toApiDateTime(value('startDate'), '08:00'),
      end: toApiDateTime(value('endDate'), '20:00'),
      note: value('note').trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t('common.close')}>
        <DialogHeader>
          <DialogTitle>{t('fleet.maintenanceTitle')}</DialogTitle>
        </DialogHeader>
        <form id="maintenance" onSubmit={submit} className="grid gap-4">
          <Field label={t('fleet.car')} htmlFor="car">
            <NativeSelect id="car" name="car">
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.title} {car.plateCode ? `· ${car.plateCode}` : ''}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('fleet.start')} htmlFor="startDate">
              <Input
                id="startDate"
                name="startDate"
                type="date"
                required
                defaultValue={defaultDate}
              />
            </Field>
            <Field label={t('fleet.end')} htmlFor="endDate">
              <Input id="endDate" name="endDate" type="date" required defaultValue={defaultDate} />
            </Field>
          </div>
          <Field label={t('fleet.note')} htmlFor="note">
            <Input
              id="note"
              name="note"
              required
              minLength={2}
              placeholder={t('fleet.notePlaceholder')}
            />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="maintenance" disabled={add.isPending}>
            {add.isPending && <LoaderCircleIcon className="animate-spin" />}
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const CAR_STATUS = {
  active: 'success',
  pending: 'warning',
  inactive: 'secondary',
  rejected: 'destructive',
} as const;

function CarsTable() {
  const t = useTranslations();
  const locale = useLocale();
  const cars = useVendorCars();
  if (cars.isPending) return <Skeleton className="h-96 rounded-3xl" />;
  if (cars.isError) return <ErrorState title={t('common.errorTitle')} body={cars.error.message} />;
  return (
    <div className="overflow-x-auto rounded-3xl border bg-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr className="text-start">
            {(['car', 'status', 'rate', 'range', 'upcoming', 'suggestions'] as const).map((key) => (
              <th key={key} className="px-4 py-3 text-start font-medium">
                {t(`fleet.columns.${key}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {cars.data.map((car) => (
            <tr key={car.id} className="hover:bg-secondary/40">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative aspect-[4/3] w-14 overflow-hidden rounded-lg">
                    <CarImage src={car.images[0]} alt={car.title} sizes="56px" />
                  </div>
                  <div>
                    <p className="font-medium">{car.title}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {car.plateCode} · {t(`categories.${car.category as 'economy'}`)}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge variant={CAR_STATUS[car.status as keyof typeof CAR_STATUS] ?? 'secondary'}>
                  {t.has(`fleet.carStatus.${car.status}` as never)
                    ? t(`fleet.carStatus.${car.status}` as never)
                    : car.status}
                </Badge>
              </td>
              <td className="px-4 py-3 font-medium tabular-nums">
                {formatAED(car.dailyRateFils, locale)}
              </td>
              <td className="px-4 py-3 text-muted-foreground tabular-nums">
                {formatAED(car.priceFloorFils, locale)} – {formatAED(car.priceCeilingFils, locale)}
              </td>
              <td className="px-4 py-3 tabular-nums">
                {formatNumber(car.upcomingBookings, locale)}
              </td>
              <td className="px-4 py-3 tabular-nums">
                {car.pendingSuggestions > 0 ? (
                  <Link
                    href="/vendor/pricing"
                    className="font-semibold text-primary hover:underline"
                  >
                    {formatNumber(car.pendingSuggestions, locale)}
                  </Link>
                ) : (
                  '–'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
