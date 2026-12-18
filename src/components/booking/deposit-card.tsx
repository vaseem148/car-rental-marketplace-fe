'use client';

import { ShieldCheckIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { Charge, Deposit } from '@/lib/api/types';
import { formatAED, formatDate, humanize } from '@/lib/format';

/** The deposit hold as a meter: what was held, what was deducted and what goes back. */
export function DepositCard({ deposit, charges }: { deposit: Deposit; charges: Charge[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const active = charges.filter((charge) => charge.status !== 'void');
  // Charge amounts already include VAT (vatFils is the VAT part of amountFils).
  const deductions = active.reduce((sum, charge) => sum + charge.amountFils, 0);
  const captured = deposit.capturedFils;
  const settled = deposit.status !== 'authorized';
  const used = settled ? captured : Math.min(deductions, deposit.amountFils);
  const share = deposit.amountFils ? Math.min(100, (used / deposit.amountFils) * 100) : 0;

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="size-5 text-primary" />
          <span className="font-display text-2xl font-bold tabular-nums">
            {formatAED(deposit.amountFils, locale)}
          </span>
        </div>
        <Badge variant={settled ? 'success' : 'default'}>
          {t.has(`depositStatus.${deposit.status}` as never)
            ? t(`depositStatus.${deposit.status}` as never)
            : humanize(deposit.status)}
        </Badge>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-success/20" aria-hidden>
        <div className="h-full rounded-full bg-amber-500" style={{ width: `${share}%` }} />
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <Stat label={t('trip.depositHeld')} value={formatAED(deposit.amountFils, locale)} />
        <Stat
          label={settled ? t('trip.depositCaptured') : t('trip.depositDeductions')}
          value={formatAED(used, locale)}
          tone="text-amber-600 dark:text-amber-400"
        />
        <Stat
          label={t('trip.depositReleased')}
          value={formatAED(settled ? deposit.releasedFils : deposit.amountFils - used, locale)}
          tone="text-success"
        />
        {deposit.outstandingFils > 0 && (
          <Stat
            label={t('trip.depositOutstanding')}
            value={formatAED(deposit.outstandingFils, locale)}
            tone="text-destructive"
          />
        )}
      </dl>

      {deposit.settledAt ? (
        <p className="text-xs text-muted-foreground">
          {t('trip.settledOn', { date: formatDate(deposit.settledAt, locale, 'dateTime') })}
        </p>
      ) : deposit.releaseDueAt ? (
        <p className="text-xs text-muted-foreground">
          {t('trip.releaseDue', { date: formatDate(deposit.releaseDueAt, locale, 'date') })}
        </p>
      ) : null}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`font-semibold tabular-nums ${tone ?? ''}`}>{value}</dd>
    </div>
  );
}
