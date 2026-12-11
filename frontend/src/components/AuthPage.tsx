'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, PackageSearch } from 'lucide-react';
import PageShell from '@/components/PageShell';
import AuthForm, { AuthFormView } from '@/components/AuthForm';
import { useAuth } from '@/context/AuthContext';
import { takeAuthReturn } from '@/lib/account';

/** Full-page sign in / create account, used on phones instead of the popup (and reachable from any screen by URL). */
export default function AuthPage({ view }: { view: AuthFormView }) {
  const router = useRouter();
  const { account, ready } = useAuth();
  const finished = useRef(false);

  useEffect(() => {
    document.title = `${view === 'login' ? 'Sign in' : 'Create account'} — Fresh House`;
  }, [view]);

  // Someone already signed in has nothing to do here
  useEffect(() => {
    if (ready && account && !finished.current) router.replace('/account');
  }, [ready, account, router]);

  const done = () => {
    finished.current = true;
    router.replace(takeAuthReturn() || '/');
  };

  return (
    <PageShell crumb="Account" className="max-w-md">
      <div className="py-4 sm:py-8">
        {!ready || (account && !finished.current) ? (
          <div className="py-16 flex justify-center text-forest">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
        ) : (
          <AuthForm view={view} onViewChange={v => router.replace(v === 'login' ? '/login' : '/register')} onDone={done} headingTag="h1" />
        )}

        <Link href="/track" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4">
          <PackageSearch className="w-4 h-4" /> Track an order without signing in
        </Link>
      </div>
    </PageShell>
  );
}
