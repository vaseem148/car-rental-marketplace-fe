'use client';

import {
  BotIcon,
  CarFrontIcon,
  DatabaseZapIcon,
  IdCardIcon,
  LanguagesIcon,
  ScanSearchIcon,
  TrendingUpIcon,
  WalletIcon,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { HubsMap } from '@/components/map';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { useMeta } from '@/lib/queries/catalog';
import { defaultTrip } from '@/lib/dubai-time';
import { formatAED, formatNumber } from '@/lib/format';

const FEATURES = [
  { key: 'integrity', icon: DatabaseZapIcon },
  { key: 'licence', icon: IdCardIcon },
  { key: 'pricing', icon: TrendingUpIcon },
  { key: 'deposit', icon: WalletIcon },
  { key: 'damage', icon: ScanSearchIcon },
  { key: 'bilingual', icon: LanguagesIcon },
] as const;

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5 },
};

export function StatsStrip() {
  const t = useTranslations('home.stats');
  const locale = useLocale();
  const { data: meta } = useMeta();
  const cars = meta?.categories.reduce((sum, category) => sum + category.count, 0);
  const stats = [
    { value: meta ? formatNumber(meta.categories.length, locale) : '–', label: t('categories') },
    { value: cars !== undefined ? formatNumber(cars, locale) : '–', label: t('cars') },
    { value: meta ? formatNumber(meta.locations.length, locale) : '–', label: t('hubs') },
    { value: formatNumber(0, locale), label: t('doubleBookings') },
  ];
  return (
    <div className="relative z-10 container-page -mt-8">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border shadow-xl shadow-black/5 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="grid gap-1 bg-card px-6 py-5">
            <dt className="order-2 text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="font-display text-3xl font-bold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Features() {
  const t = useTranslations('home');
  return (
    <section className="container-page mt-24">
      <SectionTitle title={t('featuresTitle')} subtitle={t('featuresSubtitle')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ key, icon: Icon }, index) => (
          <motion.article
            key={key}
            {...fadeUp}
            transition={{ duration: 0.5, delay: index * 0.06 }}
            className="group relative overflow-hidden rounded-3xl border bg-card p-6 transition-colors hover:border-primary/40"
          >
            <div className="absolute -end-10 -top-10 size-32 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100 md:opacity-0" />
            <span className="grid size-11 place-items-center rounded-2xl bg-primary/12 text-primary">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold">
              {t(`features.${key}.title`)}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{t(`features.${key}.body`)}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

export function Categories() {
  const t = useTranslations();
  const locale = useLocale();
  const { data: meta, isPending } = useMeta();
  const trip = defaultTrip();
  return (
    <section className="container-page mt-24">
      <SectionTitle title={t('home.categoriesTitle')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {isPending &&
          Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-3xl" />
          ))}
        {meta?.categories.map((category) => (
          <Link
            key={category.code}
            href={{ pathname: '/cars', query: { category: category.code, ...trip } }}
            className="group grid gap-3 rounded-3xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
          >
            <CarFrontIcon className="size-6 text-primary transition-transform group-hover:scale-110" />
            <div>
              <p className="font-display font-semibold">
                {t(`categories.${category.code as 'economy'}`)}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('home.carsCount', { count: category.count })}
              </p>
              {category.fromDailyFils !== null && (
                <p className="mt-1 text-xs font-medium text-primary tabular-nums">
                  {t('home.fromPerDay', { price: formatAED(category.fromDailyFils, locale) })}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Hubs() {
  const t = useTranslations('home');
  const locale = useLocale();
  const { data: meta } = useMeta();
  return (
    <section className="container-page mt-24 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
      <div>
        <SectionTitle title={t('hubsTitle')} subtitle={t('hubsSubtitle')} className="mb-6" />
        <ul className="grid gap-2 sm:grid-cols-2">
          {meta?.locations.map((location) => (
            <li
              key={location.code}
              className="flex items-center gap-2 rounded-2xl border bg-card px-3 py-2.5 text-sm"
            >
              <span className="size-2 rounded-full bg-primary" />
              <span className="truncate font-medium">
                {locale === 'ar' ? location.nameAr : location.nameEn}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="h-[360px] overflow-hidden rounded-3xl border shadow-sm" dir="ltr">
        {meta ? (
          <HubsMap locations={meta.locations} locale={locale} />
        ) : (
          <Skeleton className="size-full" />
        )}
      </div>
    </section>
  );
}

export function HowItWorks() {
  const t = useTranslations('home');
  const { data: meta } = useMeta();
  const steps = ['search', 'hold', 'verify', 'drive'] as const;
  return (
    <section className="container-page mt-24">
      <SectionTitle title={t('howTitle')} />
      <ol className="grid gap-4 md:grid-cols-4">
        {steps.map((step, index) => (
          <motion.li
            key={step}
            {...fadeUp}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="relative rounded-3xl border bg-card p-5"
          >
            <span className="font-display text-4xl font-bold text-primary/25 tabular-nums">
              0{index + 1}
            </span>
            <h3 className="mt-2 font-display text-lg font-semibold">{t(`how.${step}.title`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(`how.${step}.body`, { minutes: meta?.holdMinutes ?? 15 })}
            </p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export function DemoCallout() {
  const t = useTranslations('home');
  return (
    <section className="container-page mt-24">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-hero px-6 py-12 text-white sm:px-12">
        <div className="absolute inset-0 -z-10 bg-grid opacity-60" />
        <div className="absolute -end-20 -top-20 -z-10 size-80 rounded-full bg-primary/50 blur-[100px]" />
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="grid gap-3">
            <BotIcon className="size-8 text-accent" />
            <h2 className="font-display text-3xl font-bold tracking-tight">{t('demoTitle')}</h2>
            <p className="max-w-2xl text-white/70">{t('demoBody')}</p>
          </div>
          <Button size="lg" asChild className="bg-white text-slate-900 hover:bg-white/90">
            <Link href="/login">{t('demoCta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({
  title,
  subtitle,
  className = 'mb-8',
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
