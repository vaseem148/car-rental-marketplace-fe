'use client';

import { useLocale, useTranslations } from 'next-intl';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Analytics, Forecast } from '@/lib/api/types';
import { formatAED, formatAEDCompact, formatBps, formatDate } from '@/lib/format';

const axis = { fontSize: 11, fill: 'var(--muted-foreground)' };
const tooltipStyle = {
  background: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  fontSize: 12,
  color: 'var(--popover-foreground)',
};

/** Daily fleet utilisation in basis points. */
export function UtilisationChart({ points }: { points: Analytics['utilisation'] }) {
  const locale = useLocale();
  return (
    <div className="h-64" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="util-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="date"
            tick={axis}
            tickLine={false}
            axisLine={false}
            minTickGap={32}
            tickFormatter={(value: string) => formatDate(value, locale, 'dateShort')}
          />
          <YAxis
            tick={axis}
            tickLine={false}
            axisLine={false}
            domain={[0, 10_000]}
            tickFormatter={(value: number) => formatBps(value, locale)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(value) => formatDate(String(value), locale, 'weekday')}
            formatter={(value) => formatBps(Number(value), locale)}
          />
          <Area
            type="monotone"
            dataKey="bps"
            name="%"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#util-fill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Gross rental revenue against the vendor's net earnings, by month. */
export function RevenueChart({ points }: { points: Analytics['revenue'] }) {
  const t = useTranslations('vendor');
  const locale = useLocale();
  return (
    <div className="h-64" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="month"
            tick={axis}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: string) => formatDate(value, locale, 'monthShort')}
          />
          <YAxis
            tick={axis}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatAEDCompact(value, locale)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: 'var(--secondary)' }}
            labelFormatter={(value) => formatDate(String(value), locale, 'month')}
            formatter={(value) => formatAED(Number(value), locale)}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="grossFils" name={t('gross')} fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
          <Bar dataKey="netFils" name={t('net')} fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Forecast utilisation against what is already booked and last year, with event windows shaded. */
export function ForecastChart({ forecast }: { forecast: Forecast }) {
  const t = useTranslations('pricing.forecastLegend');
  const locale = useLocale();
  const eventDays = forecast.points.filter((point) => point.events.length > 0);
  const spans: { start: string; end: string; name: string }[] = [];
  for (const point of eventDays) {
    const last = spans.at(-1);
    const name = point.events.join(', ');
    if (last && last.name === name) last.end = point.date;
    else spans.push({ start: point.date, end: point.date, name });
  }

  return (
    <div className="h-72" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={forecast.points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          {spans.map((span) => (
            <ReferenceArea
              key={span.start}
              x1={span.start}
              x2={span.end}
              fill="var(--chart-4)"
              fillOpacity={0.15}
              label={{
                value: span.name,
                position: 'insideTop',
                fontSize: 10,
                fill: 'var(--muted-foreground)',
              }}
            />
          ))}
          <XAxis
            dataKey="date"
            tick={axis}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
            tickFormatter={(value: string) => formatDate(value, locale, 'dateShort')}
          />
          <YAxis
            tick={axis}
            tickLine={false}
            axisLine={false}
            domain={[0, 10_000]}
            tickFormatter={(value: number) => formatBps(value, locale)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(value) => formatDate(String(value), locale, 'weekday')}
            formatter={(value) => formatBps(Number(value), locale)}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="onBooksBps"
            name={t('onBooks')}
            stroke="var(--chart-3)"
            fill="var(--chart-3)"
            fillOpacity={0.15}
          />
          <Line
            type="monotone"
            dataKey="lastYearBps"
            name={t('lastYear')}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="forecastBps"
            name={t('forecast')}
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
