'use client';

import { BadgeCheckIcon, DatabaseZapIcon, ShieldCheckIcon } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { TripSearchForm, type Trip } from '@/components/search/trip-search-form';
import { useRouter } from '@/i18n/navigation';
import { defaultTrip } from '@/lib/dubai-time';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1594502184342-2e12f877aa73?w=1400&q=80&auto=format&fit=crop';

export function Hero() {
  const t = useTranslations('home');
  const router = useRouter();
  const initial = useMemo<Trip>(() => ({ location: 'DXB_T3', ...defaultTrip() }), []);

  return (
    <section className="relative isolate overflow-hidden bg-hero text-white">
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="absolute start-1/2 -top-40 -z-10 size-[640px] -translate-x-1/2 rounded-full bg-primary/40 blur-[140px] rtl:translate-x-1/2" />
      <div className="absolute end-0 bottom-0 -z-10 size-[420px] rounded-full bg-accent/20 blur-[120px]" />

      <div className="container-page grid gap-10 pt-14 pb-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pt-20 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="grid gap-6"
        >
          <span className="w-fit rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-accent backdrop-blur">
            {t('eyebrow')}
          </span>
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {t('title')}{' '}
            <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              {t('titleAccent')}
            </span>
          </h1>
          <p className="max-w-xl text-base text-white/70 sm:text-lg">{t('subtitle')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
          className="relative hidden aspect-[4/3] lg:block"
        >
          <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-primary/30">
            <Image
              src={HERO_IMAGE}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 0px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-hero/80 via-transparent to-transparent" />
          </div>
          <FloatingCard
            className="-start-8 top-8"
            delay={0.5}
            icon={<DatabaseZapIcon className="size-4 text-accent" />}
            title="EXCLUDE USING gist"
            body={t('cards.integrity')}
            mono
          />
          <FloatingCard
            className="end-6 -bottom-6"
            delay={0.7}
            icon={<ShieldCheckIcon className="size-4 text-emerald-300" />}
            title={t('cards.depositTitle')}
            body={t('cards.depositBody')}
          />
          <FloatingCard
            className="-start-4 bottom-16"
            delay={0.9}
            icon={<BadgeCheckIcon className="size-4 text-sky-300" />}
            title={t('cards.licenceTitle')}
            body={t('cards.licenceBody')}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
          className="lg:col-span-2"
        >
          <TripSearchForm
            initial={initial}
            submitLabel={t('searchCta')}
            onSearch={(trip) => router.push({ pathname: '/cars', query: { ...trip } })}
          />
        </motion.div>
      </div>
    </section>
  );
}

function FloatingCard({
  className,
  delay,
  icon,
  title,
  body,
  mono = false,
}: {
  className: string;
  delay: number;
  icon: React.ReactNode;
  title: string;
  body: string;
  mono?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: [0, -6, 0] }}
      transition={{
        opacity: { delay, duration: 0.4 },
        y: { delay, duration: 5, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`absolute flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-xl backdrop-blur-xl ${className}`}
    >
      <span className="grid size-8 place-items-center rounded-xl bg-white/10">{icon}</span>
      <span className="grid">
        <span
          className={mono ? 'font-mono text-xs font-semibold' : 'text-sm font-semibold'}
          dir={mono ? 'ltr' : undefined}
        >
          {title}
        </span>
        <span className="text-xs text-white/60">{body}</span>
      </span>
    </motion.div>
  );
}
