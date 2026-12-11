import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: 'Privacy Policy — Fresh House' };

export default function Page() {
  return (
    <PolicyPage
      title="Privacy Policy"
      sections={[
        ['What we collect', 'Your name, phone number, email address and delivery address when you order, create an account or send us a message, together with your order history.'],
        ['How we use it', 'To prepare and deliver your orders, to answer your messages and to run your account.'],
        ['Who we share it with', 'Only the people and services needed to fulfil your order, such as our delivery riders. We do not sell your details.'],
        ['What stays on your device', 'Your cart, delivery instructions and sign-in are saved in your browser so they are still there when you come back. Clearing your browser data removes them.'],
        ['Your choices', 'You can ask us to correct or delete your details by contacting us.'],
      ]}
    />
  );
}
