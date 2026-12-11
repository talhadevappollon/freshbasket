'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Crown, X } from 'lucide-react';
import ClubCardIcon from '@/components/ClubCardIcon';

const SEEN = 'fb_club_popup_dismissed';

/** One Fresh House Club invitation per visit, on the homepage. `?rewards=open` forces it open. */
export default function PromoRewardsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('rewards') === 'open';
    if (sessionStorage.getItem(SEEN) && !forced) return;
    const timer = setTimeout(() => setIsOpen(true), 700);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem(SEEN, 'true');
  };

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="club-popup-title"
    >
      <div
        data-surface="dark"
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-[400px] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-gold bg-forest p-7 text-center shadow-2xl animate-menu-in"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-3 right-3 w-10 h-10 rounded-full border border-gold/60 text-gold hover:bg-white/10 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <span className="relative mx-auto mt-2 w-20 h-20 rounded-full bg-ivory text-forest flex items-center justify-center">
          <Crown className="absolute -top-4 w-7 h-7 text-gold fill-gold" aria-hidden="true" />
          <ClubCardIcon className="w-12 h-12" detail="#d4af37" />
        </span>

        <h2 id="club-popup-title" className="mt-4 font-serif text-2xl font-bold text-gold">
          Fresh House Club
        </h2>
        <p className="mt-1 text-lg text-ivory">Join our Monthly Membership!</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory/85">Get weekly baskets of fresh fruits, vegetables &amp; dry fruits delivered right to your door.</p>

        <Link
          href="/membership-plans"
          onClick={dismiss}
          className="mt-5 w-full h-12 rounded-full bg-gradient-to-br from-[#e2c265] to-[#b8922e] text-forest text-sm font-bold flex items-center justify-center gap-2 hover:brightness-105"
        >
          Join now <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <button type="button" onClick={dismiss} className="mt-2 w-full h-11 rounded-full text-sm text-ivory/85 hover:text-ivory underline underline-offset-4 cursor-pointer">
          Maybe later
        </button>
      </div>
    </div>
  );
}
