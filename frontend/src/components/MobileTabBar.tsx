'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, LayoutList, UserRound } from 'lucide-react';
import ClubCardIcon from '@/components/ClubCardIcon';
import { useAuth } from '@/context/AuthContext';

interface Props {
  /** Opens the category menu (it lives in the header) */
  onCategories: () => void;
  categoriesOpen: boolean;
}

/**
 * Phone navigation: a borderless frosted-glass pill with Home, Categories, Account and Fresh House Club.
 * Everything is neutral grey; the club card lights up gold when touched or on its page.
 */
export default function MobileTabBar({ onCategories, categoriesOpen }: Props) {
  const pathname = usePathname() || '/';
  const { account, openAuth, modalOpen: authOpen } = useAuth();

  const item =
    'relative w-full h-full flex flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-none font-semibold whitespace-nowrap cursor-pointer transition-colors duration-200 active:scale-95';
  const tone = (on: boolean) => (on ? 'text-forest' : 'text-[#8c8c8c] hover:text-forest active:text-forest');
  const onClub = pathname.startsWith('/membership-plans');
  const onCategory = categoriesOpen || pathname.startsWith('/category');
  const onAccount = authOpen || ['/account', '/login', '/register'].includes(pathname);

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
            className={`${item} ${tone(pathname === '/')}`}
          >
            <House className="w-[22px] h-[22px]" aria-hidden="true" />
            Home
          </Link>
        </li>
        <li>
          <button type="button" onClick={onCategories} aria-haspopup="dialog" className={`${item} ${tone(onCategory)}`}>
            <LayoutList className="w-[22px] h-[22px]" aria-hidden="true" />
            Categories
          </button>
        </li>
        <li>
          <button type="button" onClick={() => openAuth()} aria-haspopup="dialog" aria-label={account ? `Account, signed in as ${account.name}` : 'Account, sign in or create one'} className={`${item} ${tone(onAccount)}`}>
            <UserRound className="w-[22px] h-[22px]" aria-hidden="true" />
            Account
            {account && <span aria-hidden="true" className="absolute top-[11px] left-1/2 ml-[7px] w-2 h-2 rounded-full bg-brand-600 ring-2 ring-white" />}
          </button>
        </li>
        <li>
          <Link href="/membership-plans" aria-current={onClub ? 'page' : undefined} className={`group ${item} ${tone(onClub)}`}>
            {/* grey card by default; gold with forest details when touched or open */}
            <span className={`group-hover:text-gold group-active:text-gold ${onClub ? 'text-gold' : ''}`}>
              <ClubCardIcon className="w-6 h-[22px]" detail={onClub ? '#0f2e1e' : '#ffffff'} />
            </span>
            Fresh House Club
          </Link>
        </li>
      </ul>
    </nav>
  );
}
