'use client';

import React from 'react';
import { Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

/** Gold progress bar towards free delivery, shared by the cart drawer and the cart page. */
export default function FreeShippingBar() {
  const { subtotal, amountUntilFreeDelivery, freeDeliveryThreshold } = useCart();
  const percent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const text =
    amountUntilFreeDelivery === 0
      ? 'You have FREE SHIPPING!'
      : `Add PKR ${amountUntilFreeDelivery.toLocaleString()} more for FREE SHIPPING!`;

  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-semibold text-forest">
        <Truck className="w-4 h-4 shrink-0 text-[#a8892c]" aria-hidden="true" />
        {text}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2 rounded-full bg-gold/20 overflow-hidden"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-[#e2c265] to-[#b8922e] transition-all duration-300" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
