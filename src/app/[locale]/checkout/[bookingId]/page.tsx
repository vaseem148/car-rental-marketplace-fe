import { CheckoutView } from '@/components/checkout/checkout-view';
import { RequireRole } from '@/components/states/require-role';
import { resolveLocale } from '@/i18n/params';

export default async function CheckoutPage({
  params,
}: PageProps<'/[locale]/checkout/[bookingId]'>) {
  await resolveLocale(params);
  const { bookingId } = await params;
  return (
    <RequireRole roles={['customer']}>
      <CheckoutView bookingId={bookingId} />
    </RequireRole>
  );
}
