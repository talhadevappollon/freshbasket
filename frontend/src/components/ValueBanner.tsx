import React from 'react';
import { CreditCard, Gift, HandHeart, MapPin, PackageCheck, Sprout, Store } from 'lucide-react';
import { COMMITMENTS } from '@/data/homeOffers';

const ICONS = { MapPin, PackageCheck, Sprout, HandHeart, Gift, CreditCard, Store } as const;

/** The curved "We always provide you the best in Karachi" band that runs into the footer on every page. */
export default function ValueBanner() {
  const row = [...COMMITMENTS, ...COMMITMENTS];
  return (
    <section data-surface="dark" className="bg-forest pt-14 pb-16 overflow-hidden [border-radius:50%/46px]" aria-label="Our commitments">
      <h2 className="px-4 text-center font-serif text-[1.75rem] md:text-4xl font-semibold text-gold leading-snug">
        We always provide
        <br />
        you the best in Karachi
      </h2>
      <div className="marquee-track mt-10">
        <ul className="marquee-inner flex w-max gap-[18px] animate-marquee pl-[18px]">
          {[...row, ...row].map((c, i) => {
            const Icon = ICONS[c.icon];
            return (
              <li
                key={i}
                aria-hidden={i >= COMMITMENTS.length ? 'true' : undefined}
                className="w-[162px] h-[184px] shrink-0 rounded-t-[72px] rounded-b-2xl border border-gold bg-white/[0.04] text-gold px-3 pt-8 pb-4 flex flex-col items-center gap-4 text-center"
              >
                <Icon className="w-12 h-12 shrink-0" strokeWidth={1.4} aria-hidden="true" />
                <span className="text-[15px] font-medium leading-snug">{c.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
