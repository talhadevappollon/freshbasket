import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: 'Refund & Return Policy — Fresh House' };

export default function Page() {
  return (
    <PolicyPage
      title="Refund & Return Policy"
      sections={[
        ['Check at the door', 'With cash on delivery you can check your groceries at the door and pay the rider afterwards.'],
        ['Something not fresh', 'Tell us on WhatsApp or by phone as soon as you open the order. If any fruit, vegetable or dairy item is not fresh, we replace it or refund it.'],
        ['Changing or cancelling', 'You can change or cancel an order until it is packed. Call or message us with your order details.'],
      ]}
    />
  );
}
