'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronUp, MessageCircle } from 'lucide-react';
import ClubCardIcon from '@/components/ClubCardIcon';

/** Floating controls on every page: WhatsApp and back-to-top bottom-right, "Join Fresh House Club" bottom-left (desktop). */
export default function WhatsAppFab() {
  // product pages have a sticky add-to-basket bar on phones: sit above it
  const lifted = (usePathname() || '').startsWith('/products/');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed z-40 right-[15px] md:right-6 ${lifted ? 'bottom-[236px]' : 'bottom-[160px]'} md:bottom-[88px] w-11 h-11 rounded-full bg-forest border border-gold text-gold shadow-xl flex items-center justify-center transition-all duration-300 cursor-pointer ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 invisible'
        }`}
      >
        <ChevronUp className="w-5 h-5" />
      </button>
      <a
        href="https://wa.me/923001234567?text=Assalam-o-Alaikum!%20I%20want%20to%20order%20groceries%20from%20Fresh%20House."
        target="_blank"
        rel="noreferrer"
        aria-label="Order on WhatsApp"
        className={`fixed z-40 right-3 md:right-[22px] ${lifted ? 'bottom-[172px]' : 'bottom-[96px]'} md:bottom-6 w-[52px] h-[52px] rounded-full bg-[#25d366] active:scale-95 text-white shadow-xl shadow-black/25 flex items-center justify-center transition-transform hover:scale-105`}
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>
      <Link
        href="/membership-plans"
        className="hidden md:flex fixed z-40 left-6 bottom-6 items-center gap-2.5 h-12 pl-1.5 pr-5 rounded-full bg-forest border border-gold text-gold text-[15px] font-bold shadow-xl shadow-black/25 hover:scale-[1.03] transition-transform"
      >
        <span className="w-9 h-9 rounded-full bg-ivory text-forest flex items-center justify-center">
          <ClubCardIcon />
        </span>
        Join Fresh House Club
      </Link>
    </>
  );
}
