import React from 'react';
import { CreditCard, Gift, HandHeart, MapPin, PackageCheck, Sprout, Store } from 'lucide-react';
import { COMMITMENTS } from '@/data/homeOffers';

const ICONS = { MapPin, PackageCheck, Sprout, HandHeart, Gift, CreditCard, Store } as const;

/** Handover figures 6, 18 and 26: curved top, flat bottom, and a running row of dome-topped cards standing on that edge. */
export default function ValueBanner() {
  const row = [...COMMITMENTS, ...COMMITMENTS];
  return (
    <section data-surface="dark" className="bg-forest pt-16 md:pt-20 overflow-hidden [border-radius:50%_50%_0_0/46px_46px_0_0]" aria-label="Our commitments">
      <h2 className="px-4 text-center font-serif text-[1.75rem] md:text-5xl font-semibold text-gold leading-snug">
        We always provide
        <br />
        you the best in Karachi
      </h2>
      <div className="marquee-track mt-10 md:mt-14">
        <ul className="marquee-inner flex w-max gap-[18px] animate-marquee pl-[18px]">
          {[...row, ...row].map((c, i) => {
            const Icon = ICONS[c.icon];
            return (
              <li
                key={i}
                aria-hidden={i >= COMMITMENTS.length ? 'true' : undefined}
                className="w-[160px] h-[164px] md:w-[196px] md:h-[188px] shrink-0 [border-radius:50%_50%_6px_6px/22px_22px_6px_6px] border border-gold bg-white/[0.04] text-gold px-4 md:px-5 pt-8 pb-6 flex flex-col justify-between"
              >
                <span className="text-[15px] md:text-base font-medium leading-snug">{c.label}</span>
                <Icon className="w-12 h-12 shrink-0 self-center" strokeWidth={1.4} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
