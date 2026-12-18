'use client';

import { BotIcon, CheckIcon, XIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { DamageFinding, DamageReport } from '@/lib/api/types';
import { formatAED, formatBps, humanize } from '@/lib/format';

const SEVERITY = { minor: 'secondary', moderate: 'warning', severe: 'destructive' } as const;

export interface FindingActions {
  onConfirm: (finding: DamageFinding, amountFils: number) => void;
  onDismiss: (finding: DamageFinding) => void;
  busyId: string | null;
}

/** AI damage checks: before/after photos and each suggested finding with its estimate. */
export function DamageReports({
  reports,
  actions,
}: {
  reports: DamageReport[];
  actions?: FindingActions;
}) {
  const t = useTranslations('ops');
  return (
    <div className="grid gap-6">
      {reports.map((report) => (
        <article key={report.id} className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t('before'), src: report.pickupImage },
              { label: t('after'), src: report.returnImage },
            ].map(({ label, src }) => (
              <figure key={label} className="grid gap-1.5">
                <div className="relative aspect-[5/3] overflow-hidden rounded-2xl border bg-secondary">
                  {src && (
                    // eslint-disable-next-line @next/next/no-img-element -- served by the API (/api/uploads, /api/damage)
                    <img src={src} alt={label} className="size-full object-cover" />
                  )}
                </div>
                <figcaption className="text-xs font-medium text-muted-foreground">
                  {label}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="flex items-start gap-2 rounded-2xl bg-primary/8 p-3 text-sm">
            <BotIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              {report.summary}
              <span className="ms-1 text-xs text-muted-foreground">
                ({report.source === 'claude' ? report.model : 'demo'})
              </span>
            </span>
          </p>
          {report.findings.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noFindings')}</p>
          ) : (
            <ul className="grid gap-3">
              {report.findings.map((finding) => (
                <Finding key={finding.id} finding={finding} actions={actions} />
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

function Finding({ finding, actions }: { finding: DamageFinding; actions?: FindingActions }) {
  const t = useTranslations('ops');
  const locale = useLocale();
  const midpoint = Math.round((finding.estimateMinFils + finding.estimateMaxFils) / 200);
  const [amount, setAmount] = useState(String(midpoint));
  const severity = (
    finding.severity in SEVERITY ? finding.severity : 'minor'
  ) as keyof typeof SEVERITY;
  const pending = finding.status === 'suggested';

  return (
    <li className="grid gap-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={SEVERITY[severity]}>{t(`severity.${severity}`)}</Badge>
        <span className="font-medium">
          {humanize(finding.damageType)} · {humanize(finding.location)}
        </span>
        <Badge
          variant={pending ? 'warning' : finding.status === 'confirmed' ? 'default' : 'secondary'}
          className="ms-auto"
        >
          {t.has(`findingStatus.${finding.status}` as never)
            ? t(`findingStatus.${finding.status}` as never)
            : humanize(finding.status)}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">{finding.description}</p>
      <p className="text-xs text-muted-foreground tabular-nums">
        {t('estimate', {
          min: formatAED(finding.estimateMinFils, locale),
          max: formatAED(finding.estimateMaxFils, locale),
        })}{' '}
        · {formatBps(Math.round(finding.confidence * 10_000), locale)}
        {finding.amountFils !== null && ` · ${formatAED(finding.amountFils, locale)}`}
      </p>
      {actions && pending && (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            min={0}
            step={50}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-label={t('amount')}
            className="w-32"
          />
          <Button
            size="sm"
            disabled={actions.busyId === finding.id || !(Number(amount) >= 0)}
            onClick={() => actions.onConfirm(finding, Math.round(Number(amount) * 100))}
          >
            <CheckIcon />
            {t('confirmFinding')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={actions.busyId === finding.id}
            onClick={() => actions.onDismiss(finding)}
          >
            <XIcon />
            {t('dismissFinding')}
          </Button>
        </div>
      )}
    </li>
  );
}
