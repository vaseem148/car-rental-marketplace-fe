import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';

const VARIANTS = {
  pending: 'warning',
  confirmed: 'default',
  picked_up: 'solid',
  returned: 'warning',
  settled: 'success',
  cancelled: 'secondary',
  expired: 'secondary',
} as const;

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations('status');
  const variant = VARIANTS[status as keyof typeof VARIANTS] ?? 'secondary';
  return <Badge variant={variant}>{t.has(status as never) ? t(status as never) : status}</Badge>;
}
