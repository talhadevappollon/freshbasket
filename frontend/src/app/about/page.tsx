import type { Metadata } from 'next';
import PageShell from '@/components/PageShell';

export const metadata: Metadata = { title: 'About us — Fresh House' };

// draft brand copy from the handover mock-up: the client confirms the final wording
const CARDS = [
  {
    title: 'Our Story',
    text: 'We searched Karachi for fruit and vegetable sellers who could offer fresh, hygienic produce at any time of the day. When we could not find one, we saw a need, and Fresh House began.',
  },
  {
    title: 'Our Aim',
    text: 'To make healthy eating easy by bringing the freshest produce to your door, supporting local farms, and taking care over how it is graded, packed, stored and transported.',
  },
  {
    title: 'Why Choose Us?',
    text: 'Fruits, vegetables, dry fruits and meat in one place, same-day delivery across Karachi, cash on delivery, and a replacement or refund if something is not fresh.',
  },
];

export default function AboutPage() {
  return (
    <PageShell crumb="About" className="max-w-[1100px]">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <img
          src="/home/about-hero.jpg"
          alt="Fresh House: straight from the farm into your homes"
          className="w-full rounded-2xl border-2 border-gold/70"
        />
        <div>
          <h1 className="text-3xl font-bold text-forest leading-tight">Your Trusted Neighborhood Food Store</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-charcoal">
            Discover a thoughtfully chosen selection of groceries, from fresh produce to everyday essentials. Count on our warm and helpful service, quality
            offerings and a hassle-free shopping journey.
          </p>
        </div>
      </div>

      <div className="mt-12 text-center">
        <p className="text-lg text-[#8a6d1d]">Hygienic, naturally-grown fruits and vegetables? Rich and fresh dried nuts?</p>
        <h2 className="mt-1 text-3xl font-bold text-forest">Fresh House is ready to deliver!</h2>
      </div>

      <div className="mt-6 mb-6 grid md:grid-cols-3 gap-5">
        {CARDS.map(c => (
          <section key={c.title} className="rounded-2xl border-2 border-gold/70 bg-white p-6">
            <h3 className="text-xl font-bold text-forest">{c.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-charcoal">{c.text}</p>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
