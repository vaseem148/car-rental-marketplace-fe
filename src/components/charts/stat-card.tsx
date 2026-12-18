import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'primary',
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'primary' | 'success' | 'warning' | 'accent';
  className?: string;
}) {
  const tones = {
    primary: 'bg-primary/12 text-primary',
    success: 'bg-success/15 text-success',
    warning: 'bg-warning/20 text-warning-foreground',
    accent: 'bg-accent/25 text-accent-foreground dark:text-accent',
  };
  return (
    <div className={cn('grid gap-3 rounded-2xl border bg-card p-4 shadow-xs', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn('grid size-8 place-items-center rounded-xl', tones[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="font-display text-2xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="-mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
