'use client';

import {
  BuildingIcon,
  CarFrontIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
  UserIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { LogoMark } from '@/components/layout/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { Link, useRouter } from '@/i18n/navigation';
import { homeFor, useAuth } from '@/lib/auth/auth-provider';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/lib/config';

/** Only same-site relative paths are honoured as a post-login destination. */
function safeNext(value: string | null): string | null {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null;
}

function usePostAuthRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));
  return (role: string) => router.replace(next ?? homeFor(role));
}

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page grid min-h-[calc(100dvh-4rem)] place-items-center py-12">
      <div className="grid w-full max-w-md gap-6">
        <div className="grid justify-items-center gap-3 text-center">
          <LogoMark className="size-12" />
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <div className="grid gap-6 rounded-3xl border bg-card p-6 shadow-xl shadow-black/5">
          {children}
        </div>
      </div>
    </div>
  );
}

const DEMO_ICONS = { customer: UserIcon, vendor: CarFrontIcon, admin: ShieldCheckIcon };

export function LoginForm() {
  const t = useTranslations('auth');
  const { login, status, user } = useAuth();
  const redirect = usePostAuthRedirect();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'authenticated' && busy === null) redirect(user.role);
  }, [status, user, busy, redirect]);

  const signIn = async (address: string, secret: string, key: string) => {
    setBusy(key);
    try {
      const signedIn = await login(address, secret);
      redirect(signedIn.role);
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void signIn(email, password, 'form');
  };

  return (
    <AuthShell title={t('loginTitle')} subtitle={t('loginSubtitle')}>
      <div className="grid gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">{t('demoTitle')}</p>
          <p className="text-xs text-muted-foreground">
            {t('demoHint', { password: DEMO_PASSWORD })}
          </p>
        </div>
        <div className="grid gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = DEMO_ICONS[account.role];
            return (
              <Button
                key={account.role}
                variant="outline"
                className="h-12 justify-start"
                disabled={busy !== null}
                onClick={() => void signIn(account.email, DEMO_PASSWORD, account.role)}
              >
                {busy === account.role ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <Icon className="text-primary" />
                )}
                <span>{t(`demoRoles.${account.role}`)}</span>
                <span className="ms-auto text-xs font-normal text-muted-foreground">
                  {account.email}
                </span>
              </Button>
            );
          })}
        </div>
      </div>
      <div className="h-px bg-border" />
      <form onSubmit={submit} className="grid gap-4">
        <Field label={t('email')} htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label={t('password')} htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Button type="submit" size="lg" disabled={busy !== null}>
          {busy === 'form' && <LoaderCircleIcon className="animate-spin" />}
          {busy === 'form' ? t('signingIn') : t('signIn')}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {t('noAccount')}{' '}
        <Link href="/register" className="font-medium text-primary hover:underline">
          {t('createOne')}
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterForm() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const { register } = useAuth();
  const redirect = usePostAuthRedirect();
  const [role, setRole] = useState<'customer' | 'vendor'>('customer');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? '').trim();
    setBusy(true);
    try {
      const user = await register({
        fullName: value('fullName'),
        email: value('email'),
        password: String(form.get('password') ?? ''),
        phone: value('phone') || undefined,
        role,
        companyName: role === 'vendor' ? value('companyName') : undefined,
        preferredLocale: locale === 'ar' ? 'ar' : 'en',
      });
      redirect(user.role);
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthShell title={t('registerTitle')} subtitle={t('registerSubtitle')}>
      <form onSubmit={(event) => void submit(event)} className="grid gap-4">
        <div className="grid gap-2">
          <span className="text-sm font-medium">{t('accountType')}</span>
          <Segmented
            label={t('accountType')}
            value={role}
            onChange={setRole}
            options={[
              { value: 'customer', label: t('asCustomer') },
              { value: 'vendor', label: t('asVendor') },
            ]}
          />
        </div>
        <Field label={t('fullName')} htmlFor="fullName">
          <Input id="fullName" name="fullName" autoComplete="name" required minLength={2} />
        </Field>
        {role === 'vendor' && (
          <Field label={t('companyName')} htmlFor="companyName" hint={t('vendorNote')}>
            <div className="relative">
              <BuildingIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="companyName" name="companyName" required minLength={2} className="ps-9" />
            </div>
          </Field>
        )}
        <Field label={t('email')} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label={t('phone')} htmlFor="phone">
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+971 50 123 4567"
          />
        </Field>
        <Field label={t('password')} htmlFor="password" hint={t('passwordHint')}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>
        <Button type="submit" size="lg" disabled={busy}>
          {busy && <LoaderCircleIcon className="animate-spin" />}
          {busy ? t('registering') : t('register')}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {t('haveAccount')}{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t('signIn')}
        </Link>
      </p>
    </AuthShell>
  );
}
