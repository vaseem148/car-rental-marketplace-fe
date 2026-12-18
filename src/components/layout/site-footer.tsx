import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { LogoMark } from './logo';

const WEB_REPO = 'https://github.com/vaseem148/car-rental-marketplace-fe';
const API_REPO = 'https://github.com/vaseem148/car-rental-marketplace-be';

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  return (
    <footer className="mt-24 border-t bg-card/50">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <LogoMark className="size-7 shrink-0" />
          <div className="grid gap-1 text-sm">
            <p className="font-medium">{t('tagline')}</p>
            <p className="text-muted-foreground">{t('demo')}</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- served by the API through the /api rewrite */}
          <a className="hover:text-foreground" href="/api/docs">
            {t('api')}
          </a>
          <a className="hover:text-foreground" href={WEB_REPO} rel="noreferrer" target="_blank">
            {t('source')} · web
          </a>
          <a className="hover:text-foreground" href={API_REPO} rel="noreferrer" target="_blank">
            {t('source')} · API
          </a>
        </nav>
      </div>
    </footer>
  );
}
