import { RequireRole } from '@/components/states/require-role';

export default function VendorLayout({ children }: LayoutProps<'/[locale]/vendor'>) {
  return <RequireRole roles={['vendor']}>{children}</RequireRole>;
}
