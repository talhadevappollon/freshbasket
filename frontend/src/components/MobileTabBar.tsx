'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ClubCardIcon from '@/components/ClubCardIcon';
import { useAuth } from '@/context/AuthContext';

interface Props {
  /** Opens the category menu (it lives in the header) */
  onCategories: () => void;
  categoriesOpen: boolean;
}

/**
 * Phone navigation: a borderless frosted-glass pill with Home, Categories, Account and Fresh House Club.
 * Tabs are neutral grey; the selected or touched one gets a gold icon and a forest label.
 */
export default function MobileTabBar({ onCategories, categoriesOpen }: Props) {
  const pathname = usePathname() || '/';
  const { account, openAuth, modalOpen: authOpen } = useAuth();

  const item =
    'relative w-full h-full flex flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-none font-semibold whitespace-nowrap cursor-pointer transition-colors duration-200 active:scale-95';
  // hover only for a real pointer: on touch screens it would stay stuck on the last tapped tab
  const tone = (on: boolean) =>
    on
      ? 'text-forest [&_svg]:text-gold [--card-detail:#0f2e1e]'
      : 'text-[#8c8c8c] active:text-forest active:[&_svg]:text-gold active:[--card-detail:#0f2e1e] [@media(hover:hover)]:hover:text-forest [@media(hover:hover)]:hover:[&_svg]:text-gold [@media(hover:hover)]:hover:[--card-detail:#0f2e1e]';
  // one tab at a time: an open menu or sign-in window wins over the page underneath
  const selected = categoriesOpen
    ? 'categories'
    : authOpen || ['/account', '/login', '/register'].includes(pathname)
      ? 'account'
      : pathname.startsWith('/category')
        ? 'categories'
        : pathname.startsWith('/membership-plans')
          ? 'club'
          : pathname === '/'
            ? 'home'
            : '';

  return (
    <nav aria-label="Quick navigation" className="md:hidden fixed inset-x-0 bottom-0 z-[45] px-4 pb-[max(10px,env(safe-area-inset-bottom))] pointer-events-none">
      <ul className="pointer-events-auto mx-auto max-w-md h-[66px] grid grid-cols-[1fr_1fr_1fr_1.35fr] items-stretch rounded-full bg-white/[0.72] backdrop-blur-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.18)] px-1.5">
        <li>
          <Link
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            onClick={e => {
              if (pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className={`${item} ${tone(selected === 'home')}`}
          >
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor" aria-hidden="true">
              <path d="M12 2.6 1.8 11.4a.9.9 0 0 0 .6 1.6H4.5v7.5c0 .6.4 1 1 1H10v-6h4v6h4.5c.6 0 1-.4 1-1V13h2.1a.9.9 0 0 0 .6-1.6z" />
            </svg>
            Home
          </Link>
        </li>
        <li>
          <button type="button" onClick={onCategories} aria-haspopup="dialog" className={`${item} ${tone(selected === 'categories')}`}>
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor" aria-hidden="true">
              <path d="M3 4h3.5v3.5H3zm6 .5h12V7H9zM3 10.25h3.5v3.5H3zm6 .5h12v2.5H9zM3 16.5h3.5V20H3zm6 .5h12v2.5H9z" />
            </svg>
            Categories
          </button>
        </li>
        <li>
          <button type="button" onClick={() => openAuth()} aria-haspopup="dialog" aria-label={account ? `Account, signed in as ${account.name}` : 'Account, sign in or create one'} className={`${item} ${tone(selected === 'account')}`}>
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="7.5" r="5" />
              <path d="M2.8 21.5c0-4.5 4.1-7.5 9.2-7.5s9.2 3 9.2 7.5z" />
            </svg>
            Account
            {account && <span aria-hidden="true" className="absolute top-[11px] left-1/2 ml-[7px] w-2 h-2 rounded-full bg-brand-600 ring-2 ring-white" />}
          </button>
        </li>
        <li>
          <Link href="/membership-plans" aria-current={selected === 'club' ? 'page' : undefined} className={`${item} ${tone(selected === 'club')}`}>
            <ClubCardIcon className="w-6 h-[22px]" detail="var(--card-detail, #fff)" />
            Fresh House Club
          </Link>
        </li>
      </ul>
    </nav>
  );
}
