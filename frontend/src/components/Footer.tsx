'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Headphones, Heart, Mail, Phone, X } from 'lucide-react';
import ValueBanner from '@/components/ValueBanner';
import VendorForm from '@/components/VendorForm';
import { FEATURED_AISLES } from '@/data/aisles';
import { SOCIAL_LINKS, SocialLink } from '@/data/socialLinks';
import { HELPLINE, HELPLINE_TEL, SUPPORT_EMAIL } from '@/data/contact';

const ICON_PATHS: Record<SocialLink['key'], React.ReactNode> = {
  tiktok: <path d="M14 3v11.2a3.7 3.7 0 1 1-3.7-3.7M14 3c.4 2.6 2 4.2 4.6 4.5" fill="none" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" />
      <circle cx="12" cy="12" r="4" fill="none" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </>
  ),
  facebook: <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3.5H8V21h3.5v-7.5H15L15.5 10h-4V7.8c0-.5.4-.8.8-.8H15z" stroke="none" />,
  linkedin: <path d="M4 9h3.4v11H4zM5.7 3.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.2v1.6C14 9.5 15.2 8.8 16.8 8.8c2.7 0 3.7 1.7 3.7 4.5V20h-3.4v-6c0-1.4-.3-2.4-1.7-2.4-1.5 0-2 1.1-2 2.6V20H10z" stroke="none" />,
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  whatsapp: <path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.5 19zM9 8.5c0 4 2.5 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1-1-2z" fill="none" />,
};

// each icon turns into its own brand colour on hover
const BRAND_HOVER: Record<SocialLink['key'], string> = {
  tiktok: 'hover:bg-black hover:text-white',
  instagram: 'hover:bg-[linear-gradient(45deg,#f09433,#dc2743,#8a3ab9)] hover:text-white',
  facebook: 'hover:bg-[#1877f2] hover:text-white',
  linkedin: 'hover:bg-[#0a66c2] hover:text-white',
  youtube: 'hover:bg-[#ff0000] hover:text-white',
  x: 'hover:bg-black hover:text-white',
  whatsapp: 'hover:bg-[#25d366] hover:text-white',
};

const linkCls = 'block py-1 text-[15px] text-charcoal hover:text-forest hover:underline underline-offset-4 cursor-pointer text-left';

const COLUMNS: string[][][] = [
  [
    ['About Us', '/about'],
    ['Contact Us', '/contact'],
    ['Fresh House Club', '/membership-plans'],
    ['Recipes', '/recipes'],
    ['Track your order', '/track'],
    ['Blogs', '/blogs'],
  ],
  [
    ['Login', '/login'],
    ['My Account', '/account'],
    ['Postal Codes', '/postal-codes'],
    ['Become a Vendor', ''], // opens the pop-up
    ['Privacy Policy', '/privacy-policy'],
    ['Refund & Return Policy', '/refund-policy'],
    ['Terms & Conditions', '/terms'],
  ],
  FEATURED_AISLES.slice(0, 6).map(a => [a.name, `/category/${a.slug}`]),
  FEATURED_AISLES.slice(6).map(a => [a.name, `/category/${a.slug}`]),
];

// shortcut: the apps are not published yet, so the badges are not links; wrap each in <a> with its store URL
const APPLE = <path fill="currentColor" d="M16.4 12.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.300.8s-1.700-.8-2.800-.8c-1.5 0-2.8.8-3.600 2.100-1.500 2.700-.4 6.600 1.100 8.800.7 1.100 1.600 2.200 2.700 2.200 1.100 0 1.500-.7 2.800-.7s1.700.7 2.800.7c1.200 0 1.900-1.100 2.600-2.100.8-1.200 1.200-2.400 1.200-2.500 0 0-2.200-.9-2.200-3.400zM14.2 6.2c.6-.7 1-1.7.9-2.700-.9 0-1.9.6-2.500 1.300-.6.6-1 1.600-.9 2.600 1 .1 1.9-.5 2.500-1.200z" />;
const PLAY = (
  <>
    <path fill="#00d2ff" d="M4 3.500v17l9-8.500z" />
    <path fill="#00f076" d="M4 3.500l12.500 7-3.500 1.500z" />
    <path fill="#ff3a44" d="M4 20.500l12.500-7-3.500-1.500z" />
    <path fill="#ffc400" d="M16.500 10.500L21 12l-4.500 1.500L13 12z" />
  </>
);

function StoreBadge({ small, big, logo }: { small: string; big: string; logo: React.ReactNode }) {
  return (
    <span title="App coming soon" className="inline-flex items-center gap-2.5 h-12 px-3.5 rounded-lg bg-black text-white border border-white/25 select-none">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        {logo}
      </svg>
      <span className="flex flex-col">
        <span className="text-[10px] leading-none uppercase tracking-wide">{small}</span>
        <span className="text-base font-semibold leading-tight">{big}</span>
      </span>
    </span>
  );
}

export default function Footer() {
  const vendor = useRef<HTMLDialogElement>(null);

  return (
    <footer className="mt-12 bg-ivory text-charcoal">
      <ValueBanner />

      <div className="max-w-[1200px] mx-auto px-4 pt-10 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <h2 className="text-lg font-bold text-forest">Connect with us</h2>
            <ul className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map(s => {
                const cls = `w-10 h-10 rounded-full border border-gold bg-forest text-gold flex items-center justify-center transition duration-300 hover:scale-110 ${BRAND_HOVER[s.key]}`;
                const icon = (
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICON_PATHS[s.key]}
                  </svg>
                );
                return (
                  <li key={s.key}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} className={cls}>
                        {icon}
                      </a>
                    ) : (
                      <span title={s.label} className={cls}>
                        {icon}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex gap-3">
            <StoreBadge small="Download on the" big="App Store" logo={APPLE} />
            <StoreBadge small="Get it on" big="Google Play" logo={PLAY} />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_19rem] xl:grid-cols-[repeat(4,minmax(0,1fr))_25rem] gap-x-6 gap-y-8">
          {COLUMNS.map((column, i) => (
            <ul key={i}>
              {column.map(([label, href]) => (
                <li key={label}>
                  {href ? (
                    <Link href={href} className={linkCls}>
                      {label}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => vendor.current?.showModal()} aria-haspopup="dialog" className={linkCls}>
                      {label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ))}

          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="flex items-center gap-4 rounded-xl border border-gold px-4 py-3 hover:bg-white transition-colors">
              <Mail className="w-6 h-6 text-[#a8892c] shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-xs font-bold uppercase tracking-wide text-[#8a6d1f]">Email Support</span>
                <span className="block font-bold text-forest">{SUPPORT_EMAIL}</span>
              </span>
            </a>
            <p className="my-2 flex items-center gap-3 font-serif text-sm tracking-wide text-[#8a6d1f] before:h-px before:flex-1 before:bg-gold after:h-px after:flex-1 after:bg-gold">
              JUST DIAL FRESH
            </p>
            <a href={HELPLINE_TEL} className="flex flex-wrap sm:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center justify-between gap-3 rounded-xl border border-gold px-3.5 py-3 hover:bg-white transition-colors">
              <span className="flex items-center gap-3">
                <Headphones className="w-6 h-6 text-[#a8892c] shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#8a6d1f]">Customer Helpline</span>
                  <span className="block font-bold text-forest whitespace-nowrap">{HELPLINE}</span>
                </span>
              </span>
              <span className="text-center sm:border-l sm:border-gold/60 sm:pl-3 lg:border-l-0 lg:pl-0 xl:border-l xl:pl-3">
                <span className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-gold text-forest text-sm font-bold whitespace-nowrap">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" /> 0339-99-FRESH
                </span>
                <span className="block mt-1 text-[10px] font-semibold uppercase tracking-wide text-charcoal">Memorable brand number</span>
              </span>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-gold/40 flex flex-col sm:flex-row items-center justify-between text-sm text-slate-600 gap-2 text-center pb-28 md:pb-14">
          <p>&copy; {new Date().getFullYear()} Fresh House. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-gold fill-gold" aria-label="love" /> for seamless grocery delivery
          </p>
        </div>
      </div>

      <dialog
        ref={vendor}
        aria-labelledby="vendor-title"
        onClick={e => e.target === vendor.current && vendor.current.close()}
        className="m-auto w-[min(40rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] rounded-2xl border border-gold bg-ivory p-0 text-left backdrop:bg-black/60"
      >
        <div className="relative p-6 sm:p-8">
          <button type="button" onClick={() => vendor.current?.close()} aria-label="Close" className="absolute top-3 right-3 w-10 h-10 rounded-full bg-forest text-gold flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
          <h2 id="vendor-title" className="text-2xl font-bold text-forest">
            Become a Vendor
          </h2>
          <p className="mt-2 mb-5 text-sm text-slate-700">
            We believe in working with the best. You are welcome to be a part of our ever-growing healthy family by reaching out to us!
          </p>
          <VendorForm labelled />
        </div>
      </dialog>
    </footer>
  );
}
