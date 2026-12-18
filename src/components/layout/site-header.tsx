'use client';

import {
  CalendarCheckIcon,
  CarFrontIcon,
  ChartNoAxesCombinedIcon,
  IdCardIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ShieldCheckIcon,
  SparklesIcon,
  WarehouseIcon,
  XIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

type NavKey =
  'cars' | 'trips' | 'licence' | 'overview' | 'fleet' | 'bookings' | 'pricing' | 'admin';
type NavItem = { href: string; key: NavKey; icon: typeof CarFrontIcon };

const CUSTOMER_NAV: NavItem[] = [
  { href: '/cars', key: 'cars', icon: CarFrontIcon },
  { href: '/bookings', key: 'trips', icon: CalendarCheckIcon },
  { href: '/licence', key: 'licence', icon: IdCardIcon },
];
const VENDOR_NAV: NavItem[] = [
  { href: '/vendor', key: 'overview', icon: LayoutDashboardIcon },
  { href: '/vendor/fleet', key: 'fleet', icon: WarehouseIcon },
  { href: '/vendor/bookings', key: 'bookings', icon: CalendarCheckIcon },
  { href: '/vendor/pricing', key: 'pricing', icon: ChartNoAxesCombinedIcon },
];
const ADMIN_NAV: NavItem[] = [
  { href: '/admin', key: 'admin', icon: ShieldCheckIcon },
  { href: '/cars', key: 'cars', icon: CarFrontIcon },
];

function navFor(role: string | undefined): NavItem[] {
  if (role === 'vendor') return VENDOR_NAV;
  if (role === 'admin') return ADMIN_NAV;
  return CUSTOMER_NAV;
}

function isActive(pathname: string, href: string) {
  if (href === '/vendor') return pathname === '/vendor';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const t = useTranslations('nav');
  const { status, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = navFor(user?.role);

  const signOut = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label={t('menu')}>
          {items.map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
                isActive(pathname, href) && 'bg-secondary text-foreground',
              )}
            >
              <Icon className="size-4" />
              {t(key)}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1">
          <Suspense>
            <LocaleSwitcher className="hidden sm:inline-flex" />
          </Suspense>
          <ThemeToggle />
          {status === 'authenticated' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ms-1 grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={user.fullName}
                >
                  {user.fullName.slice(0, 1).toUpperCase()}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <span className="block text-muted-foreground">{t('signedInAs')}</span>
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {user.fullName}
                  </span>
                  <span className="block truncate text-muted-foreground">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {items.map(({ href, key, icon: Icon }) => (
                  <DropdownMenuItem key={href} asChild>
                    <Link href={href}>
                      <Icon />
                      {t(key)}
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void signOut()}>
                  <LogOutIcon />
                  {t('signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : status === 'anonymous' ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" asChild>
                <Link href="/login">{t('signIn')}</Link>
              </Button>
              <Button asChild>
                <Link href="/register">
                  <SparklesIcon />
                  {t('signUp')}
                </Link>
              </Button>
            </div>
          ) : (
            <span className="ms-1 size-9 animate-pulse rounded-full bg-secondary" aria-hidden />
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t('menu')}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <XIcon /> : <MenuIcon />}
          </Button>
        </div>
      </div>

      {open && (
        <nav
          className="container-page grid gap-1 border-t pt-2 pb-4 md:hidden"
          aria-label={t('menu')}
        >
          {items.map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary',
                isActive(pathname, href) && 'bg-secondary',
              )}
            >
              <Icon className="size-4 text-muted-foreground" />
              {t(key)}
            </Link>
          ))}
          <div className="mt-2 flex items-center gap-2">
            <Suspense>
              <LocaleSwitcher />
            </Suspense>
            {status === 'anonymous' && (
              <Button asChild className="ms-auto" onClick={() => setOpen(false)}>
                <Link href="/login">{t('signIn')}</Link>
              </Button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
