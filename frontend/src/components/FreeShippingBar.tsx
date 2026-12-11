'use client';

import React from 'react';
import { Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

/** Progress towards free delivery: a thin gold bar in the drawer, a brushed-gold box (`boxed`) on the cart page. */
export default function FreeShippingBar({ boxed = false }: { boxed?: boolean }) {
  const { subtotal, amountUntilFreeDelivery, freeDeliveryThreshold } = useCart();
  const percent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const text =
    amountUntilFreeDelivery === 0
      ? 'You have FREE SHIPPING!'
      : `Add PKR ${amountUntilFreeDelivery.toLocaleString()} more for FREE SHIPPING!`;

  return (
    <div className={boxed ? 'rounded-xl bg-gradient-to-br from-[#e2c265] via-[#d4af37] to-[#b8922e] p-4' : undefined}>
      <p className="flex items-center gap-2 text-sm font-semibold text-forest">
        {!boxed && <Truck className="w-4 h-4 shrink-0 text-[#a8892c]" aria-hidden="true" />}
        {text}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <div
          role="progressbar"
          aria-label="Progress to free shipping"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className={`flex-1 h-2 rounded-full overflow-hidden ${boxed ? 'bg-white' : 'bg-gold/20'}`}
        >
          <div className={`h-full rounded-full transition-all duration-300 ${boxed ? 'bg-forest' : 'bg-gradient-to-r from-[#e2c265] to-[#b8922e]'}`} style={{ width: `${percent}%` }} />
        </div>
        {boxed && (
          <span className="w-8 h-8 shrink-0 rounded-full bg-white text-forest flex items-center justify-center">
            <Truck className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
}
