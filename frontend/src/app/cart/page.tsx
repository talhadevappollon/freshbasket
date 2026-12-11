'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import PageShell from '@/components/PageShell';
import QuantityStepper from '@/components/QuantityStepper';
import FreeShippingBar from '@/components/FreeShippingBar';
import { useCart } from '@/context/CartContext';
import { maxOrderQuantity } from '@/lib/availability';
import { PLACEHOLDER_IMG } from '@/lib/placeholder';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, totalItems, subtotal, deliveryFee, total, setIsCheckoutOpen } = useCart();
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');

  // Checkout picks these up from 'fb_notes' as its order notes
  useEffect(() => {
    setNotes(localStorage.getItem('fb_notes') || '');
  }, []);
  const saveNotes = (value: string) => {
    setNotes(value);
    localStorage.setItem('fb_notes', value);
  };

  return (
    <PageShell crumb="Cart">
      {items.length === 0 ? (
        <div className="rounded-3xl border border-gold/60 bg-white p-10 text-center max-w-lg mx-auto my-6">
          <ShoppingCart className="w-10 h-10 text-gold mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-forest">Your cart is empty</h1>
          <p className="text-sm text-slate-500 mt-1 mb-5">Add some fresh fruits, vegetables or dry fruits.</p>
          <Link href="/" className="inline-flex h-11 px-6 items-center rounded-full bg-forest text-ivory text-sm font-bold">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8 items-start mb-6">
          <section aria-labelledby="cart-items">
            <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-gold/50">
              <h1 id="cart-items" className="text-2xl font-bold text-forest">
                Your items ({totalItems})
              </h1>
              <span className="text-sm text-slate-500">
                Subtotal <strong className="text-forest tabular-nums">PKR {subtotal.toLocaleString()}</strong>
              </span>
            </div>

            <ul className="mt-3 rounded-2xl border border-gold/40 bg-white px-3 sm:px-4 divide-y divide-gold/30">
              {items.map(item => {
                const price = item.variant?.price ?? item.product.price;
                return (
                  <li key={`${item.product.id}-${item.variant?.id ?? 0}`} className="py-4 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3">
                    <Link href={`/products/${item.product.slug}`} className="shrink-0">
                      <img
                        src={item.variant?.image || item.product.primary_image || PLACEHOLDER_IMG}
                        alt={item.product.name}
                        className="w-20 h-20 object-contain rounded-2xl bg-white border border-gold/50 p-1.5"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.product.slug}`} className="block text-[15px] font-semibold text-charcoal hover:text-forest line-clamp-2">
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-slate-500">
                        {item.variant?.title || item.product.unit || '1 unit'} · PKR {price.toLocaleString()}
                      </p>
                    </div>
                    <div className="w-full sm:w-auto flex items-center justify-between gap-4">
                      <QuantityStepper
                        value={item.quantity}
                        max={maxOrderQuantity(item.product)}
                        label={item.product.name}
                        onChange={q => updateQuantity(item.product.id, q, item.variant?.id)}
                      />
                      <span className="sm:min-w-[100px] text-right text-[15px] font-bold text-forest tabular-nums">
                        PKR {(price * item.quantity).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.variant?.id)}
                        aria-label={`Remove ${item.product.name}`}
                        className="w-10 h-10 rounded-full text-slate-500 hover:text-brand-700 hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-3">
              {/* quantities already save as they change; this confirms it to shoppers used to a button */}
              <button
                type="button"
                onClick={() => setStatus('Your cart is up to date.')}
                className="h-11 px-6 rounded-full border border-gold bg-ivory text-forest text-sm font-bold hover:bg-white cursor-pointer"
              >
                Update Cart
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="h-11 px-6 rounded-full border-[1.5px] border-forest bg-forest text-ivory text-sm font-bold hover:bg-white hover:text-forest transition-colors cursor-pointer"
              >
                Clear Cart
              </button>
            </div>
            <p role="status" className="mt-2 text-sm text-forest">
              {status}
            </p>
          </section>

          <aside className="rounded-3xl border border-gold/60 bg-white p-5 sm:p-6 space-y-4 lg:sticky lg:top-36">
            <h2 className="text-xl font-bold text-forest">Summary</h2>
            <dl className="space-y-2 text-sm text-charcoal">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">PKR {subtotal.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{deliveryFee === 0 ? 'Free' : `PKR ${deliveryFee.toLocaleString()}`}</dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-gold/40 text-base font-bold text-forest">
                <dt>Grand Total</dt>
                <dd className="tabular-nums">PKR {total.toLocaleString()}</dd>
              </div>
            </dl>
            <FreeShippingBar boxed />
            <Link href="/postal-codes" className="inline-block text-sm text-forest underline underline-offset-4">
              View Shipping Charges
            </Link>
            <label className="block">
              <span className="sr-only">Delivery instructions</span>
              <textarea
                rows={3}
                maxLength={500}
                value={notes}
                onChange={e => saveNotes(e.target.value)}
                placeholder="Enter delivery instructions"
                className="w-full rounded-xl border border-[#d9cfae] bg-white p-3 text-sm focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/20"
              />
            </label>
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full h-12 rounded-full border-[1.5px] border-forest bg-forest text-ivory hover:bg-white hover:text-forest text-[15px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="text-center text-xs text-slate-500">Cash on delivery · Fresh delivery across Karachi</p>
          </aside>
        </div>
      )}
    </PageShell>
  );
}
