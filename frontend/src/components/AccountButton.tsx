'use client';

import React from 'react';
import { UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

/** Sits beside the basket: opens sign in / create account, or the account window when signed in. */
export default function AccountButton() {
  const { account, openAuth } = useAuth();
  const label = account ? `Your account, ${account.name}` : 'Sign in or create an account';

  return (
    <button
      type="button"
      onClick={() => openAuth()}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      className="flex items-center justify-center w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 md:w-10 md:h-10 shrink-0 rounded-full border border-gold bg-ivory text-forest hover:bg-white active:scale-95 transition-all duration-200 cursor-pointer"
    >
      {account ? (
        <span className="w-6 h-6 rounded-full bg-forest text-gold text-[11px] font-black flex items-center justify-center" aria-hidden="true">
          {account.name.trim().charAt(0).toUpperCase()}
        </span>
      ) : (
        <UserRound className="w-[18px] h-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
