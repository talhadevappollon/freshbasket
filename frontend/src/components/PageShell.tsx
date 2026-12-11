'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import OrderSuccessModal from '@/components/OrderSuccessModal';
import Breadcrumb from '@/components/Breadcrumb';
import { fetchCategories } from '@/lib/api';
import { Category } from '@/types';

/** Header, breadcrumb, cart and curved footer around an inner page. */
export default function PageShell({
  crumb,
  className = 'max-w-[1200px]',
  surface = 'bg-ivory',
  children,
}: {
  crumb: string;
  className?: string;
  surface?: string;
  children: React.ReactNode;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  return (
    <div className={`min-h-screen flex flex-col ${surface}`}>
      <Header categories={categories} />
      <main id="main-content" className="flex-1 pb-4">
        <div className="max-w-[1200px] mx-auto px-4 pt-5">
          <Breadcrumb trail={[{ label: crumb }]} />
        </div>
        <div className={`${className} mx-auto px-4`}>{children}</div>
      </main>
      <CartDrawer />
      <CheckoutModal />
      <OrderSuccessModal />
      <Footer />
    </div>
  );
}
