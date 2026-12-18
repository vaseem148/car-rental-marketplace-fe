'use client';

import { cn } from '@/lib/utils';

/** A row of mutually exclusive options (a radio group styled as tabs). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; hint?: string }[];
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex gap-1 overflow-x-auto rounded-xl bg-secondary p-1', className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
            value === option.value && 'bg-card text-foreground shadow-sm',
          )}
        >
          {option.label}
          {option.hint && (
            <span className="ms-1.5 text-xs text-muted-foreground tabular-nums">{option.hint}</span>
          )}
        </button>
      ))}
    </div>
  );
}
