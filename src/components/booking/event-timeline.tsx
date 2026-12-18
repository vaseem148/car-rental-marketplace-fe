'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { BookingEvent } from '@/lib/api/types';
import { formatDate, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

const POSITIVE = new Set(['confirmed', 'picked_up', 'returned', 'settled', 'deposit_released']);
const NEGATIVE = new Set(['cancelled', 'hold_expired', 'damage_confirmed', 'charge_added']);

/** The booking's audit trail, newest last. Every state change writes one of these events. */
export function EventTimeline({ events }: { events: BookingEvent[] }) {
  const t = useTranslations('events');
  const locale = useLocale();
  return (
    <ol className="relative grid gap-4 ps-5 before:absolute before:inset-y-1 before:start-[5px] before:w-px before:bg-border">
      {events.map((event) => (
        <li key={event.id} className="relative grid gap-0.5">
          <span
            className={cn(
              'absolute -start-5 top-1 size-[11px] rounded-full border-2 border-card bg-muted-foreground/60',
              POSITIVE.has(event.type) && 'bg-success',
              NEGATIVE.has(event.type) && 'bg-amber-500',
            )}
          />
          <p className="text-sm font-medium">
            {t.has(event.type as never) ? t(event.type as never) : humanize(event.type)}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatDate(event.createdAt, locale, 'dateTime')}
            {event.actorRole ? ` · ${event.actorRole}` : ''}
          </p>
        </li>
      ))}
    </ol>
  );
}
