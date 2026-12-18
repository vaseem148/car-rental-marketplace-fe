'use client';

import { LanguagesIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = locale === 'ar' ? 'en' : 'ar';
  const query = Object.fromEntries(searchParams.entries());

  return (
    <Link
      href={{ pathname, query }}
      locale={target}
      lang={target}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-secondary',
        target === 'ar' && 'font-arabic',
        className,
      )}
    >
      <LanguagesIcon className="size-4 text-muted-foreground" />
      {t('switchLanguage')}
    </Link>
  );
}
