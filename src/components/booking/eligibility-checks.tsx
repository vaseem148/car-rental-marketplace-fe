'use client';

import { CircleAlertIcon, CircleCheckIcon, CircleXIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Eligibility } from '@/lib/api/types';
import { humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

const ICONS = { ok: CircleCheckIcon, review: CircleAlertIcon, block: CircleXIcon };
const TONES = { ok: 'text-success', review: 'text-amber-500', block: 'text-destructive' };

/** The licence rules the API evaluated for a booking (or for the licence in general). */
export function EligibilityChecks({ eligibility }: { eligibility: Eligibility }) {
  const t = useTranslations('eligibility');
  const locale = useLocale();
  return (
    <ul className="grid gap-2.5">
      {eligibility.checks.map((check) => {
        const severity = (
          check.severity in ICONS ? check.severity : 'review'
        ) as keyof typeof ICONS;
        const Icon = ICONS[severity];
        const title = t.has(`checks.${check.code}` as never)
          ? t(`checks.${check.code}` as never)
          : humanize(check.code);
        const detail = locale === 'en' ? check.message : t(`severity.${severity}`);
        const same = detail.replace(/\.$/, '').toLowerCase() === title.toLowerCase();
        return (
          <li key={check.code} className="flex items-start gap-2.5 text-sm">
            <Icon className={cn('mt-0.5 size-4 shrink-0', TONES[severity])} />
            <div className="grid gap-0.5">
              <p className="font-medium">{title}</p>
              {!same && <p className="text-xs text-muted-foreground">{detail}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
