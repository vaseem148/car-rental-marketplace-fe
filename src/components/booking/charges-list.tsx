'use client';

import { BotIcon, Trash2Icon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { Charge } from '@/lib/api/types';
import { formatAED, formatDate, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Post-rental charges: Salik tolls, fines, fuel, extra km and confirmed damage. */
export function ChargesList({
  charges,
  onVoid,
  busyId,
}: {
  charges: Charge[];
  onVoid?: (charge: Charge) => void;
  busyId?: string | null;
}) {
  const t = useTranslations();
  const locale = useLocale();
  if (charges.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('trip.noCharges')}</p>;
  }
  return (
    <ul className="divide-y">
      {charges.map((charge) => {
        const isVoid = charge.status === 'void';
        return (
          <li
            key={charge.id}
            className={cn('flex items-center gap-3 py-2.5', isVoid && 'opacity-50')}
          >
            <div className="grid min-w-0 flex-1 gap-0.5">
              <p className={cn('text-sm font-medium', isVoid && 'line-through')}>
                {t.has(`chargeTypes.${charge.type}` as never)
                  ? t(`chargeTypes.${charge.type}` as never)
                  : humanize(charge.type)}
                {['ai', 'claude', 'demo'].includes(charge.source) && (
                  <BotIcon className="ms-1.5 inline size-3.5 text-primary" />
                )}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {charge.description}
                {charge.reference ? ` · ${charge.reference}` : ''}
                {charge.incurredAt
                  ? ` · ${formatDate(charge.incurredAt, locale, 'dateShort')}`
                  : ''}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums">
              {formatAED(charge.amountFils, locale)}
            </span>
            {onVoid && !isVoid && charge.source === 'vendor' && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('ops.remove')}
                disabled={busyId === charge.id}
                onClick={() => onVoid(charge)}
              >
                <Trash2Icon />
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
