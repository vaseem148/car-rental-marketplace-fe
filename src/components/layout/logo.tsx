import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** The Sayyara mark: a road curve that doubles as an "S", inside an electric-blue tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8', className)}>
      <defs>
        <linearGradient id="sayyara-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#sayyara-tile)" />
      <path
        d="M22.5 9.5h-9a3.75 3.75 0 0 0 0 7.5h5a3.75 3.75 0 0 1 0 7.5h-9"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M22.5 9.5h-9a3.75 3.75 0 0 0 0 7.5h5a3.75 3.75 0 0 1 0 7.5h-9"
        fill="none"
        stroke="#67e8f9"
        strokeWidth="0.9"
        strokeDasharray="1.6 2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5', className)} aria-label="Sayyara">
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">Sayyara</span>
    </Link>
  );
}
