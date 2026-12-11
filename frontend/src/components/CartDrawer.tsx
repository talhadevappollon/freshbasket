'use client';

import React, { useEffect } from 'react';
import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import QuantityStepper from '@/components/QuantityStepper';
import AddedToast from '@/components/AddedToast';
import ClubCardIcon from '@/components/ClubCardIcon';
import FreeShippingBar from '@/components/FreeShippingBar';
import { X, ShoppingCart, ArrowRight, Crown, ShieldCheck } from 'lucide-react';
import { maxOrderQuantity } from '@/lib/availability';

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, totalItems, subtotal, setIsCheckoutOpen } = useCart();
  const close = () => setIsCartOpen(false);

  // Escape closes the dialog; the page behind stays put while it is open
  useEffect(() => {
    if (!isCartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isCartOpen, setIsCartOpen]);

  // The add-to-basket toast lives here so every page that mounts the drawer gets it
  if (!isCartOpen) return <AddedToast />;

  return (
    <div className="fixed inset-0 z-[70] overflow-hidden" role="dialog" aria-modal="true" aria-label="Cart">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-ivory shadow-2xl flex flex-col animate-slide-in-right">
          <div className="px-5 py-4 flex items-center justify-between border-b border-gold/40">
            <h2 className="flex items-center gap-2.5 text-xl font-bold text-forest">
              Cart
              <span className="h-6 px-2.5 rounded-full bg-gold text-forest text-xs font-bold flex items-center">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="w-11 h-11 rounded-full bg-forest text-gold hover:brightness-125 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <ShoppingCart className="w-10 h-10 text-gold mb-3" aria-hidden="true" />
              <p className="text-forest font-bold">Your cart is empty</p>
              <p className="text-sm text-slate-500 mt-1 mb-5">Add some fresh fruits, vegetables or dry fruits.</p>
              <button type="button" onClick={close} className="h-11 px-6 rounded-full bg-forest text-ivory text-sm font-bold cursor-pointer">
                Start shopping
              </button>
            </div>
          ) : (
            <>
              <div className="px-5 pt-4">
                <FreeShippingBar />
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-3 flex flex-col">
                <ul className="divide-y divide-gold/30">
                  {items.map(item => (
                    <li key={`${item.product.id}-${item.variant?.id ?? 0}`} className="py-3.5 flex gap-3">
                      <Link href={`/products/${item.product.slug}`} onClick={close} className="shrink-0">
                        <img
                          src={item.variant?.image || item.product.primary_image || PLACEHOLDER_IMG}
                          alt={item.product.name}
                          className="w-16 h-16 object-contain rounded-xl bg-white border border-gold/40 p-1"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <Link href={`/products/${item.product.slug}`} onClick={close} className="block truncate text-sm font-semibold text-charcoal hover:text-forest">
                              {item.product.name}
                            </Link>
                            <p className="text-xs text-slate-500">{item.variant?.title || item.product.unit || '1 unit'}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id, item.variant?.id)}
                            aria-label={`Remove ${item.product.name}`}
                            className="w-8 h-8 -mt-1 -mr-1 rounded-full text-[#a8892c] hover:text-brand-700 hover:bg-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <QuantityStepper
                            value={item.quantity}
                            max={maxOrderQuantity(item.product)}
                            label={item.product.name}
                            onChange={q => updateQuantity(item.product.id, q, item.variant?.id)}
                          />
                          <span className="text-sm font-bold text-forest tabular-nums">
                            PKR {((item.variant?.price ?? item.product.price) * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* rests on the subtotal when the list is short, scrolls with it when the list is long */}
                <div className="mt-auto shrink-0 rounded-2xl bg-forest border border-gold p-4 flex items-start gap-3">
                  <span className="relative w-11 h-11 shrink-0 rounded-full bg-ivory text-forest flex items-center justify-center">
                    <Crown className="absolute -top-2.5 w-4 h-4 text-gold fill-gold" aria-hidden="true" />
                    <ClubCardIcon className="w-7 h-7" detail="#d4af37" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-gold font-bold text-sm">Fresh House Club</p>
                    <p className="text-ivory text-sm">Join our Monthly Membership!</p>
                    <p className="text-ivory/80 text-xs mt-0.5">Get weekly baskets of fresh fruits, vegetables &amp; dry fruits delivered right to your door.</p>
                    <Link
                      href="/membership-plans"
                      onClick={close}
                      className="mt-2 inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-gold text-forest text-xs font-bold hover:brightness-105"
                    >
                      Join now <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-gold/40 bg-white">
                <div className="flex justify-between text-base font-bold text-forest">
                  <span>Subtotal</span>
                  <span className="tabular-nums">PKR {subtotal.toLocaleString()}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">Shipping &amp; taxes calculated at checkout</p>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    setIsCheckoutOpen(true);
                  }}
                  className="mt-3 w-full h-12 rounded-full border-[1.5px] border-forest bg-forest text-ivory hover:bg-white hover:text-forest text-[15px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Checkout <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <Link
                  href="/cart"
                  onClick={close}
                  className="mt-2 w-full h-11 rounded-full border border-gold bg-ivory text-forest text-sm font-bold flex items-center justify-center hover:bg-[#f0e9d8]"
                >
                  View Cart
                </Link>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#a8892c]" aria-hidden="true" />
                  Secure checkout · Fresh delivery across Karachi
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
