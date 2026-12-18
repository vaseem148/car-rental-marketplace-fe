'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRightIcon,
  BotIcon,
  CircleAlertIcon,
  IdCardIcon,
  ImageUpIcon,
  KeyboardIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Trash2Icon,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { EligibilityChecks } from '@/components/booking/eligibility-checks';
import { EmptyState, PageHeader, PageSpinner } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { api, ApiError } from '@/lib/api/client';
import type { LicenceFields, LicenceIn, LicenceSummary, ScanResult } from '@/lib/api/types';
import { formatBps, formatDate } from '@/lib/format';
import { useAIStatus, useCountries, useLicence } from '@/lib/queries/bookings';
import { cn } from '@/lib/utils';

type Draft = {
  fields: LicenceFields;
  source: 'claude' | 'demo' | 'manual';
  confidence: number | null;
  warnings: string[];
};

const EMPTY_FIELDS: LicenceFields = {
  fullName: '',
  licenceNumber: '',
  issuingCountry: 'AE',
  issueDate: null,
  expiryDate: null,
  dateOfBirth: null,
  classes: ['B'],
};

export function LicenceView() {
  const t = useTranslations('licence');
  const searchParams = useSearchParams();
  const next = searchParams.get('next');
  const licence = useLicence();
  const aiStatus = useAIStatus();
  const [image, setImage] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [aiOff, setAiOff] = useState(false);

  useEffect(
    () => () => {
      if (image?.startsWith('blob:')) URL.revokeObjectURL(image);
    },
    [image],
  );

  const scan = useMutation({
    mutationFn: (file: File | null) =>
      file
        ? api<ScanResult>('/licence/scan', { method: 'POST', body: file })
        : api<ScanResult>('/licence/scan/sample', { method: 'POST' }),
    onSuccess: (result) => {
      setAiOff(false);
      setDraft({
        fields: result.fields,
        source: result.source,
        confidence: result.confidence,
        warnings: result.warnings,
      });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'AI_UNAVAILABLE') setAiOff(true);
      else toast.error(error.message);
    },
  });

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setDraft(null);
    setImage(URL.createObjectURL(file));
    scan.mutate(file);
  };
  const scanSample = () => {
    setDraft(null);
    setImage('/api/licence/sample-image');
    scan.mutate(null);
  };
  const enterManually = () => {
    setImage(null);
    setAiOff(false);
    setDraft({ fields: EMPTY_FIELDS, source: 'manual', confidence: null, warnings: [] });
  };

  const aiReady = aiStatus.data?.status === 'ready';

  return (
    <div className="container-page py-10">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="grid content-start gap-6">
          <section className="relative isolate grid gap-5 overflow-hidden rounded-3xl bg-hero p-6 text-white">
            <div className="absolute inset-0 -z-10 bg-grid opacity-70" />
            <div className="absolute -end-16 -top-16 -z-10 size-64 rounded-full bg-primary/50 blur-[90px]" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-1">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                  <SparklesIcon className="size-5 text-accent" />
                  {t('scanTitle')}
                </h2>
                <p className="max-w-lg text-sm text-white/70">{t('scanBody')}</p>
              </div>
              {aiStatus.data && (
                <Badge variant="glass">
                  <BotIcon />
                  {aiStatus.data.model} · {aiStatus.data.status}
                </Badge>
              )}
            </div>

            {(scan.isPending || image) && (
              <div className="relative mx-auto aspect-[1.586] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-black/30">
                {image && (
                  // eslint-disable-next-line @next/next/no-img-element -- a local preview or the API's sample image
                  <img src={image} alt="" className="size-full object-contain" />
                )}
                {scan.isPending && (
                  <>
                    <motion.div
                      className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-300/40 to-transparent"
                      initial={{ top: '-15%' }}
                      animate={{ top: '100%' }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                    />
                    <span className="absolute inset-x-0 bottom-3 text-center text-sm font-medium text-cyan-100">
                      {t('scanning')}
                    </span>
                  </>
                )}
              </div>
            )}

            {(aiOff || (!aiReady && aiStatus.data)) && (
              <p className="flex items-start gap-2 rounded-2xl bg-white/10 p-3 text-sm text-white/85">
                <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-amber-300" />
                {t('aiOff')}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                className="bg-white text-slate-900 hover:bg-white/90"
                disabled={scan.isPending}
              >
                <label className="cursor-pointer">
                  <ImageUpIcon />
                  {t('upload')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={onFile}
                  />
                </label>
              </Button>
              <Button
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15"
                disabled={scan.isPending}
                onClick={scanSample}
              >
                <IdCardIcon />
                {t('trySample')}
              </Button>
              <Button
                variant="ghost"
                className="text-white hover:bg-white/10"
                onClick={enterManually}
              >
                <KeyboardIcon />
                {t('manual')}
              </Button>
            </div>
            <p className="text-xs text-white/55">
              {t('uploadHint')} {t('sampleNote')}
            </p>
          </section>

          {draft && (
            <ReviewForm
              key={JSON.stringify(draft)}
              draft={draft}
              onSaved={() => {
                setDraft(null);
                setImage(null);
              }}
            />
          )}
        </div>

        <aside className="grid content-start gap-4">
          {licence.isPending ? (
            <PageSpinner />
          ) : licence.data?.licence ? (
            <CurrentLicence summary={licence.data} />
          ) : (
            <EmptyState icon={IdCardIcon} title={t('noneTitle')} body={t('noneBody')} />
          )}
          {next && licence.data?.licence && next.startsWith('/') && !next.startsWith('//') && (
            <Button asChild size="lg">
              <Link href={next}>
                {t('continue')}
                <ArrowRightIcon className="rtl:rotate-180" />
              </Link>
            </Button>
          )}
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
            {t('privacy')}
          </p>
        </aside>
      </div>
    </div>
  );
}

function ReviewForm({ draft, onSaved }: { draft: Draft; onSaved: () => void }) {
  const t = useTranslations('licence');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const countries = useCountries();
  const [fields, setFields] = useState(draft.fields);
  const [classes, setClasses] = useState(draft.fields.classes.join(', '));
  const [hasIdp, setHasIdp] = useState(false);

  const save = useMutation({
    mutationFn: (body: LicenceIn) => api<LicenceSummary>('/licence', { method: 'PUT', body }),
    onSuccess: (summary) => {
      queryClient.setQueryData(['licence'], summary);
      toast.success(t('saved'));
      onSaved();
    },
    onError: (error) => toast.error(error.message),
  });

  const set = (patch: Partial<LicenceFields>) => setFields((current) => ({ ...current, ...patch }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({
      fullName: fields.fullName.trim(),
      licenceNumber: fields.licenceNumber.trim(),
      issuingCountry: fields.issuingCountry,
      issueDate: fields.issueDate ?? '',
      expiryDate: fields.expiryDate ?? '',
      dateOfBirth: fields.dateOfBirth ?? '',
      classes: classes
        .split(',')
        .map((value) => value.trim().toUpperCase())
        .filter(Boolean),
      hasInternationalPermit: hasIdp,
      source: draft.source,
      confidence: draft.confidence,
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={submit}
      className="grid gap-5 rounded-3xl border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">{t('reviewTitle')}</h2>
        <div className="flex gap-2">
          <Badge variant={draft.source === 'manual' ? 'secondary' : 'default'}>
            <BotIcon />
            {t(`source.${draft.source}`)}
          </Badge>
          {draft.confidence !== null && (
            <Badge variant="outline">
              {t('confidence', { value: formatBps(Math.round(draft.confidence * 10_000), locale) })}
            </Badge>
          )}
        </div>
      </div>
      {draft.warnings.length > 0 && (
        <div className="rounded-2xl bg-warning/15 p-3 text-sm">
          <p className="font-medium">{t('warnings')}</p>
          <ul className="mt-1 list-disc ps-5 text-muted-foreground">
            {draft.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('fullName')} htmlFor="fullName">
          <Input
            id="fullName"
            required
            minLength={2}
            value={fields.fullName}
            onChange={(event) => set({ fullName: event.target.value })}
          />
        </Field>
        <Field label={t('licenceNumber')} htmlFor="licenceNumber">
          <Input
            id="licenceNumber"
            dir="ltr"
            required
            minLength={4}
            value={fields.licenceNumber}
            onChange={(event) => set({ licenceNumber: event.target.value })}
          />
        </Field>
        <Field label={t('issuingCountry')} htmlFor="country">
          <NativeSelect
            id="country"
            value={fields.issuingCountry}
            onChange={(event) => set({ issuingCountry: event.target.value })}
          >
            {(countries.data ?? [])
              .slice()
              .sort((a, b) =>
                locale === 'ar'
                  ? a.nameAr.localeCompare(b.nameAr, 'ar')
                  : a.nameEn.localeCompare(b.nameEn),
              )
              .map((country) => (
                <option key={country.countryCode} value={country.countryCode}>
                  {locale === 'ar' ? country.nameAr : country.nameEn}
                </option>
              ))}
            {!countries.data && (
              <option value={fields.issuingCountry}>{fields.issuingCountry}</option>
            )}
          </NativeSelect>
        </Field>
        <Field label={t('classes')} htmlFor="classes" hint={t('classesHint')}>
          <Input
            id="classes"
            dir="ltr"
            required
            value={classes}
            onChange={(event) => setClasses(event.target.value)}
          />
        </Field>
        <Field label={t('dateOfBirth')} htmlFor="dob">
          <Input
            id="dob"
            type="date"
            required
            value={fields.dateOfBirth ?? ''}
            onChange={(event) => set({ dateOfBirth: event.target.value || null })}
          />
        </Field>
        <Field label={t('issueDate')} htmlFor="issued">
          <Input
            id="issued"
            type="date"
            required
            value={fields.issueDate ?? ''}
            onChange={(event) => set({ issueDate: event.target.value || null })}
          />
        </Field>
        <Field label={t('expiryDate')} htmlFor="expires">
          <Input
            id="expires"
            type="date"
            required
            value={fields.expiryDate ?? ''}
            onChange={(event) => set({ expiryDate: event.target.value || null })}
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-[var(--primary)]"
          checked={hasIdp}
          onChange={(event) => setHasIdp(event.target.checked)}
        />
        {t('hasIdp')}
      </label>
      <Button type="submit" size="lg" className="w-fit" disabled={save.isPending}>
        {save.isPending && <LoaderCircleIcon className="animate-spin" />}
        {t('save')}
      </Button>
    </motion.form>
  );
}

const STATUS_VARIANT = {
  eligible: 'success',
  needs_review: 'warning',
  ineligible: 'destructive',
} as const;

function CurrentLicence({ summary }: { summary: LicenceSummary }) {
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const licence = summary.licence!;
  const remove = useMutation({
    mutationFn: () => api('/licence', { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['licence'] });
      toast.success(t('licence.removed'));
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="grid gap-4">
      <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-800 p-5 text-white shadow-xl shadow-primary/30">
        <div className="absolute inset-0 -z-10 bg-grid opacity-40" />
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs tracking-widest text-white/70 uppercase">{t('licence.current')}</p>
          <Badge variant="glass">{t(`licence.source.${licence.source as 'demo'}`)}</Badge>
        </div>
        <p className="mt-4 font-display text-xl font-semibold">{licence.fullName}</p>
        <p className="font-mono text-lg tracking-widest" dir="ltr">
          {licence.licenceNumberMasked}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-white/60">{t('licence.issuingCountry')}</dt>
            <dd>{licence.countryName ?? licence.issuingCountry}</dd>
          </div>
          <div>
            <dt className="text-xs text-white/60">{t('licence.classes')}</dt>
            <dd dir="ltr" className="text-start">
              {licence.classes.join(', ')}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-white/60">{t('licence.dateOfBirth')}</dt>
            <dd>{formatDate(licence.dateOfBirth, locale)}</dd>
          </div>
          <div>
            <dt className="text-xs text-white/60">{t('licence.expiryDate')}</dt>
            <dd>{formatDate(licence.expiryDate, locale)}</dd>
          </div>
        </dl>
        {licence.countryPolicy && (
          <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs">
            {t(`licence.policy.${licence.countryPolicy as 'accepted'}`)}
          </p>
        )}
      </div>

      {summary.eligibility && (
        <div className="grid gap-3 rounded-3xl border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">{t('licence.byCategory')}</h3>
            <Badge variant={STATUS_VARIANT[summary.eligibility.status]}>
              {t(`eligibility.${summary.eligibility.status}`)}
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {summary.categories.map((category) => (
              <div
                key={category.category}
                className={cn(
                  'grid gap-0.5 rounded-xl border p-2 text-center text-xs',
                  category.status === 'eligible' && 'border-success/40 bg-success/8',
                  category.status === 'ineligible' &&
                    'border-destructive/30 bg-destructive/5 opacity-70',
                  category.status === 'needs_review' && 'border-warning/50 bg-warning/10',
                )}
              >
                <span className="font-medium">
                  {t(`categories.${category.category as 'economy'}`)}
                </span>
                <span className="text-muted-foreground">
                  {t('licence.minAge', { age: category.minAge })}
                </span>
              </div>
            ))}
          </div>
          <EligibilityChecks eligibility={summary.eligibility} />
        </div>
      )}
      <Button
        variant="ghost"
        className="w-fit text-destructive"
        disabled={remove.isPending}
        onClick={() => remove.mutate()}
      >
        <Trash2Icon />
        {t('licence.remove')}
      </Button>
    </div>
  );
}
