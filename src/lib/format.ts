// Display helpers. Money is integer fils (1 AED = 100 fils) everywhere in the API.
// Latin digits in both languages, as on UAE price tags.

const localeTag = (locale: string) => (locale === 'ar' ? 'ar-AE' : 'en-AE');

export function formatAED(
  fils: number,
  locale: string,
  { decimals }: { decimals?: 'auto' | 'always' } = {},
): string {
  const whole = fils % 100 === 0 && decimals !== 'always';
  return new Intl.NumberFormat(localeTag(locale), {
    style: 'currency',
    currency: 'AED',
    numberingSystem: 'latn',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(fils / 100);
}

/** Compact amounts for chart axes and stat tiles, e.g. "AED 1.2M". */
export function formatAEDCompact(fils: number, locale: string): string {
  return new Intl.NumberFormat(localeTag(locale), {
    style: 'currency',
    currency: 'AED',
    numberingSystem: 'latn',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(fils / 100);
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(localeTag(locale), { numberingSystem: 'latn' }).format(value);
}

/** Basis points to a percentage: 1250 -> "12.5%". */
export function formatBps(bps: number, locale: string, { signed = false } = {}): string {
  return new Intl.NumberFormat(localeTag(locale), {
    style: 'percent',
    numberingSystem: 'latn',
    maximumFractionDigits: 1,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(bps / 10_000);
}

const dateFormats = {
  date: { day: 'numeric', month: 'short', year: 'numeric' },
  dateShort: { day: 'numeric', month: 'short' },
  weekday: { weekday: 'short', day: 'numeric', month: 'short' },
  dateTime: {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  },
  time: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
  month: { month: 'long', year: 'numeric' },
  monthShort: { month: 'short' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof dateFormats;

/** Formats an instant (or a 'YYYY-MM-DD' date) in Dubai time. */
export function formatDate(
  value: string | Date,
  locale: string,
  style: DateStyle = 'date',
): string {
  const date =
    typeof value === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(value)
      ? new Date(`${value.length === 7 ? `${value}-01` : value}T12:00:00+04:00`)
      : new Date(value);
  return new Intl.DateTimeFormat(localeTag(locale), {
    ...dateFormats[style],
    numberingSystem: 'latn',
    timeZone: 'Asia/Dubai',
  }).format(date);
}

/** "in 12:34" style countdown text for the booking hold. */
export function formatCountdown(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** 'picked_up' -> 'Picked up' for codes without a translation. */
export const humanize = (code: string): string =>
  code.charAt(0).toUpperCase() + code.slice(1).replaceAll('_', ' ');
