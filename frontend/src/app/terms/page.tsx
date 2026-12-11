import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: 'Terms & Conditions — Fresh House' };

export default function Page() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      sections={[
        ['Orders', 'An order is accepted once we confirm it. If an item turns out to be unavailable, we will contact you before delivery.'],
        ['Prices and weights', 'Prices are shown in Pakistani Rupees and can change with the market. Fresh produce and meat are natural products, so size and appearance vary.'],
        ['Delivery and payment', 'We deliver within Karachi. The delivery charge is shown at checkout before you place your order, and cash on delivery is available.'],
        ['Your account', 'Keep your password private and give us accurate contact and address details so your order reaches you.'],
      ]}
    />
  );
}
