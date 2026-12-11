'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { Plus, Minus, Eye, Check } from 'lucide-react';
import { unavailableLabel } from '@/lib/availability';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

const stepBtn = 'w-7 h-7 rounded-full border-2 border-gold text-gold flex items-center justify-center hover:bg-white/10 active:scale-90 transition cursor-pointer';

/** Ivory card with a gold border: "+" until added, then a forest stepper; unavailable items stay listed. */
export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const cartItem = items.find(it => it.product.id === product.id);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 1400);
  };

  const unavailable = unavailableLabel(product);
  const offSeason = product.availability === 'out_of_season';
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
      : null;

  return (
    <article
      className={`relative h-full group flex flex-col rounded-xl border border-gold p-[15px] text-center ${
        unavailable ? (offSeason ? 'bg-[#efece6]' : 'bg-[#fdf2f2]') : 'bg-ivory'
      }`}
    >
      {discount && !offSeason && (
        <span className="absolute top-2.5 left-2.5 z-10 bg-brand-600 text-white text-xs font-bold px-2 py-0.5 rounded-full pointer-events-none">-{discount}%</span>
      )}

      {/* Photo (multiply drops the white studio background into the ivory card) */}
      <div className="relative h-[120px] flex items-center justify-center">
        <Link href={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center" aria-label={`View ${product.name}`} tabIndex={-1}>
          <img
            src={product.primary_image || PLACEHOLDER_IMG}
            alt={product.name}
            width={120}
            height={120}
            className={`h-full w-auto max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out-expo ${unavailable ? 'opacity-75' : ''}`}
            loading="lazy"
            decoding="async"
            onError={e => {
              (e.target as HTMLImageElement).src = PLACEHOLDER_IMG;
            }}
          />
        </Link>
        {onQuickView && (
          <button
            type="button"
            onClick={e => {
              e.preventDefault();
              onQuickView(product);
            }}
            className="hidden sm:flex absolute -bottom-1 h-8 bg-white hover:bg-forest hover:text-ivory text-forest px-3 rounded-full text-xs font-bold shadow-md opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 items-center gap-1.5 border border-gold cursor-pointer"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="w-3.5 h-3.5" />
            Quick view
          </button>
        )}
      </div>

      {/* Title, review line, price (Out of Season items show no price) */}
      <div className="mt-3 flex-1 flex flex-col">
        <Link href={`/products/${product.slug}`} className="min-h-[44px] text-sm font-medium leading-[22px] text-forest line-clamp-3 hover:underline underline-offset-2" title={product.name}>
          {product.name}
        </Link>
        <div className="mt-auto pt-2">
          <p className="text-xs text-slate-500">Be the first to review</p>
          <div className="min-h-[34px]">
            {!offSeason && <p className="text-lg font-bold leading-[34px] text-forest tabular-nums">Rs.{product.price.toLocaleString()}</p>}
            {discount && !offSeason && <s className="block text-xs text-slate-500 -mt-1.5 tabular-nums">Rs.{product.compare_at_price!.toLocaleString()}</s>}
          </div>
        </div>
      </div>

      <div className="mt-2.5">
        {unavailable ? (
          <button
            type="button"
            disabled
            className={`w-full h-[44px] rounded-lg border text-sm font-bold cursor-not-allowed ${
              offSeason ? 'border-[#b8a88a] bg-[#efece6] text-[#4a4a4a]' : 'border-[#9b1c1c] bg-[#fdf2f2] text-[#9b1c1c]'
            }`}
          >
            {unavailable}
          </button>
        ) : cartItem ? (
          <div className="h-[44px] rounded-lg bg-forest px-2.5 flex items-center justify-between">
            <button type="button" onClick={() => updateQuantity(product.id, cartItem.quantity - 1)} className={stepBtn} aria-label={`Decrease ${product.name} quantity`}>
              <Minus className="w-3.5 h-3.5" strokeWidth={3} />
            </button>
            <span className="text-xl font-bold text-gold tabular-nums" aria-live="polite">
              {cartItem.quantity}
            </span>
            <button type="button" onClick={() => updateQuantity(product.id, cartItem.quantity + 1)} className={stepBtn} aria-label={`Increase ${product.name} quantity`}>
              <Plus className="w-3.5 h-3.5" strokeWidth={3} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className="w-full h-[44px] rounded-lg border border-gold bg-ivory hover:bg-white text-forest flex items-center justify-center transition-colors duration-300 cursor-pointer"
            aria-label={`Add ${product.name} to basket`}
          >
            {justAdded ? <Check className="w-6 h-6" strokeWidth={2.5} /> : <Plus className="w-6 h-6" strokeWidth={2.5} />}
          </button>
        )}
      </div>
    </article>
  );
}
