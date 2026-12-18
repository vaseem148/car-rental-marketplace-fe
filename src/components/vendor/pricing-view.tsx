'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarRangeIcon,
  CheckIcon,
  LoaderCircleIcon,
  RefreshCwIcon,
  SparklesIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  XIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ForecastChart } from '@/components/charts/charts';
import { CarImage } from '@/components/cars/car-image';
import { EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api/client';
import type { Suggestion } from '@/lib/api/types';
import { formatAED, formatBps, formatDate } from '@/lib/format';
import { useForecast, useSuggestions } from '@/lib/queries/vendor';
import { CATEGORIES } from '@/lib/search-params';
import { cn } from '@/lib/utils';

type Reason =
  | { type: 'event'; name: string; upliftBps: number }
  | { type: 'season'; label: string }
  | { type: 'utilisation'; forecastBps: number }
  | { type: 'guardrail'; bound: 'ceiling' | 'floor'; fils: number };

export function PricingView() {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('suv');
  const forecast = useForecast(category);
  const suggestions = useSuggestions();

  const refresh = useMutation({
    mutationFn: () => api<{ created: number }>('/vendor/pricing/refresh', { method: 'POST' }),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ['vendor'] });
      toast.success(t('pricing.refreshed', { count: result.created }));
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="container-page py-10">
      <PageHeader
        title={t('pricing.title')}
        subtitle={t('pricing.subtitle')}
        action={
          <Button variant="outline" disabled={refresh.isPending} onClick={() => refresh.mutate()}>
            {refresh.isPending ? <LoaderCircleIcon className="animate-spin" /> : <RefreshCwIcon />}
            {t('pricing.refresh')}
          </Button>
        }
      />

      <section className="grid gap-4 rounded-3xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">{t('pricing.forecast')}</h2>
          <Segmented
            label={t('search.category')}
            value={category}
            onChange={setCategory}
            options={CATEGORIES.map((code) => ({ value: code, label: t(`categories.${code}`) }))}
          />
        </div>
        {forecast.isError ? (
          <ErrorState title={t('common.errorTitle')} body={forecast.error.message} />
        ) : forecast.data ? (
          <div className={cn('transition-opacity', forecast.isFetching && 'opacity-60')}>
            <ForecastChart forecast={forecast.data} />
          </div>
        ) : (
          <Skeleton className="h-72" />
        )}
      </section>

      <section className="mt-8 grid gap-4">
        <h2 className="font-display text-xl font-semibold">
          {t('pricing.suggestions')}
          {suggestions.data && (
            <span className="ms-2 text-base font-normal text-muted-foreground tabular-nums">
              {suggestions.data.length}
            </span>
          )}
        </h2>
        {suggestions.isPending ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-52 rounded-3xl" />
            ))}
          </div>
        ) : suggestions.isError ? (
          <ErrorState title={t('common.errorTitle')} body={suggestions.error.message} />
        ) : suggestions.data.length === 0 ? (
          <EmptyState
            icon={SparklesIcon}
            title={t('pricing.emptyTitle')}
            body={t('pricing.emptyBody')}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {suggestions.data.map((suggestion) => (
              <SuggestionCard key={suggestion.id} suggestion={suggestion} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const decide = useMutation({
    mutationFn: (action: 'accept' | 'reject') =>
      api<Suggestion>(`/vendor/pricing/suggestions/${suggestion.id}/${action}`, { method: 'POST' }),
    onSuccess: (_, action) => {
      void queryClient.invalidateQueries({ queryKey: ['vendor'] });
      toast.success(t(action === 'accept' ? 'pricing.accepted' : 'pricing.rejected'));
    },
    onError: (error) => toast.error(error.message),
  });
  const up = suggestion.changeBps > 0;
  const Trend = up ? TrendingUpIcon : TrendingDownIcon;
  const reasons = suggestion.reasons as unknown as Reason[];

  return (
    <article className="grid gap-4 rounded-3xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <div className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-xl">
          <CarImage src={suggestion.carImage} alt={suggestion.carTitle} sizes="64px" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{suggestion.carTitle}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarRangeIcon className="size-3.5" />
            {t('pricing.dates', {
              start: formatDate(suggestion.startDate, locale, 'dateShort'),
              end: formatDate(suggestion.endDate, locale, 'dateShort'),
            })}
          </p>
        </div>
        <Badge variant={up ? 'success' : 'destructive'}>
          <Trend />
          {formatBps(suggestion.changeBps, locale, { signed: true })}
        </Badge>
      </div>

      <div className="flex items-end gap-4">
        <div>
          <p className="text-xs text-muted-foreground">{t('pricing.current')}</p>
          <p className="font-display text-lg text-muted-foreground tabular-nums line-through decoration-1">
            {formatAED(suggestion.currentRateFils, locale)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('pricing.suggested')}</p>
          <p className="font-display text-2xl font-bold tabular-nums">
            {formatAED(suggestion.suggestedRateFils, locale)}
            <span className="text-sm font-normal text-muted-foreground">{t('common.perDay')}</span>
          </p>
        </div>
        <p className="ms-auto text-end text-xs text-muted-foreground">
          {t('pricing.utilisation', {
            value: formatBps(suggestion.forecastUtilisationBps, locale),
          })}
        </p>
      </div>

      <ul className="flex flex-wrap gap-1.5">
        {reasons
          .filter((reason) => reason.type !== 'utilisation')
          .map((reason, index) => (
            <li key={index}>
              <Badge variant={reason.type === 'guardrail' ? 'warning' : 'secondary'}>
                {reason.type === 'event'
                  ? t('pricing.reasons.event', {
                      name: reason.name,
                      uplift: formatBps(reason.upliftBps, locale, { signed: true }),
                    })
                  : reason.type === 'season'
                    ? t('pricing.reasons.season', { label: reason.label })
                    : t('pricing.reasons.guardrail', {
                        bound: t(`pricing.bound.${reason.bound}`),
                        amount: formatAED(reason.fils, locale),
                      })}
              </Badge>
            </li>
          ))}
      </ul>
      <p className="text-sm text-muted-foreground" dir="auto">
        {suggestion.explanation}
      </p>

      <div className="flex gap-2">
        <Button
          className="flex-1"
          disabled={decide.isPending}
          onClick={() => decide.mutate('accept')}
        >
          {decide.isPending && decide.variables === 'accept' ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <CheckIcon />
          )}
          {t('pricing.accept')}
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          disabled={decide.isPending}
          onClick={() => decide.mutate('reject')}
        >
          <XIcon />
          {t('pricing.reject')}
        </Button>
      </div>
    </article>
  );
}
