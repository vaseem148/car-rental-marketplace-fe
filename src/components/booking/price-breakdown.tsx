'use client';

import { CalendarCheckIcon, GaugeIcon, ShieldIcon, ZapIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Quote } from '@/lib/api/types';
import { formatAED, formatDate, formatNumber, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Every line of the quote: daily rates, cover, extras, fees, VAT, deposit and cancellation. */
export function PriceBreakdown({
  quote,
  className,
  compact = false,
}: {
  quote: Quote;
  className?: string;
  compact?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const tierSaving = quote.tier !== 'daily' && quote.savingsFils > 0;
  const lineLabel = (code: string) =>
    t.has(`lines.${code}` as never) ? t(`lines.${code}` as never) : humanize(code);

  return (
    <div className={cn('grid gap-4 text-sm', className)}>
      {!compact && quote.dayRates.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs font-medium text-muted-foreground">{t('booking.dailyRates')}</p>
          <div className="flex flex-wrap gap-1.5">
            {quote.dayRates.map((day) => (
              <span
                key={day.date}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs tabular-nums',
                  day.dynamic && 'border-amber-400/50 bg-amber-400/10',
                )}
              >
                <span className="text-muted-foreground">
                  {formatDate(day.date, locale, 'dateShort')}
                </span>
                <span className="font-semibold">{formatAED(day.rateFils, locale)}</span>
                {day.dynamic && <ZapIcon className="size-3 text-amber-500" />}
              </span>
            ))}
          </div>
        </div>
      )}

      <dl className="grid gap-2">
        {tierSaving && (
          <>
            <Row
              label={t('booking.listPrice')}
              value={formatAED(quote.listPriceFils, locale)}
              muted
            />
            <Row
              label={t('booking.tierSaving', {
                tier: t(quote.tier === 'monthly' ? 'car.monthly' : 'car.weekly'),
              })}
              value={`−${formatAED(quote.savingsFils, locale)}`}
              className="text-success"
            />
          </>
        )}
        {quote.lines.map((line) => (
          <Row
            key={line.code}
            label={
              line.code === 'rental'
                ? `${lineLabel(line.code)} · ${t('common.days', { count: line.quantity })}`
                : line.quantity > 1
                  ? `${lineLabel(line.code)} × ${line.quantity}`
                  : lineLabel(line.code)
            }
            value={formatAED(line.amountFils, locale)}
          />
        ))}
        <div className="my-1 border-t" />
        <Row label={t('booking.subtotal')} value={formatAED(quote.subtotalFils, locale)} muted />
        <Row label={t('booking.vat')} value={formatAED(quote.vatFils, locale)} muted />
        <Row
          label={t('booking.total')}
          value={formatAED(quote.totalFils, locale)}
          className="pt-1 font-display text-lg font-bold"
        />
      </dl>

      <ul className="grid gap-2 rounded-2xl bg-secondary/70 p-3 text-xs">
        <li className="flex items-start gap-2">
          <ShieldIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span className="flex-1">{t('booking.deposit')}</span>
          <span className="font-semibold tabular-nums">{formatAED(quote.depositFils, locale)}</span>
        </li>
        <li className="flex items-start gap-2">
          <GaugeIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span>{t('booking.includedKm', { km: formatNumber(quote.includedKm, locale) })}</span>
        </li>
        <li className="flex items-start gap-2">
          <CalendarCheckIcon className="mt-0.5 size-3.5 shrink-0 text-success" />
          <span>
            {t('booking.freeCancelUntil', {
              date: formatDate(quote.freeCancellationUntil, locale, 'dateTime'),
            })}
          </span>
        </li>
      </ul>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  className,
}: {
  label: string;
  value: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <dt className={cn(muted && 'text-muted-foreground')}>{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
