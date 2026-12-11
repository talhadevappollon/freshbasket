'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { CalendarDays, Leaf, Package } from 'lucide-react';
import { Category } from '@/types';
import { CATEGORY_ICONS } from '@/data/categoryIcons';
import { emojiFor } from '@/data/homeCatalogue';
import { SHELF_FILTERS, ShelfFilter } from '@/lib/availability';

interface Props {
  items: { cat: Category; label: string }[];
  activeSlug: string;
  filter: ShelfFilter;
  onFilter: (f: ShelfFilter) => void;
}

const tile = (on: boolean) =>
  `w-[68px] h-[68px] md:w-[88px] md:h-[88px] rounded-xl bg-white flex items-center justify-center overflow-hidden transition-all duration-200 ${
    on ? 'border-2 border-forest shadow-[0_0_0_3px_rgba(212,175,55,0.5)]' : 'border border-gold/60 group-hover:border-gold'
  }`;
const caption = (on: boolean) => `block text-xs md:text-[13px] leading-tight line-clamp-2 ${on ? 'font-bold text-[#8a6d1f]' : 'font-medium text-slate-700 group-hover:text-forest'}`;
const column = 'group flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform duration-150 cursor-pointer';

/**
 * The picture cards above a category's products: the category, its sub-categories, then
 * "Out of Stock" and "Out of Season". The selected one has the green and gold border.
 */
export default function SubCategoryTiles({ items, activeSlug, filter, onFilter }: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  // bring the open tile into view when the row scrolls sideways
  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
    const box = scroller.current;
    if (!el || !box) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'auto' });
  }, [activeSlug, filter, items.length]);

  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl bg-ivory border border-gold/50 p-3">
      <div ref={scroller} className="relative -mx-3 px-3 py-1 overflow-x-auto no-scrollbar">
        <ul className="flex gap-2.5 md:gap-3 w-max pr-3" aria-label="Sub-categories">
          {items.map(({ cat, label }) => {
            const on = !filter && cat.slug === activeSlug;
            const isParent = !cat.name.includes('/');
            const img = isParent ? CATEGORY_ICONS[label] || cat.preview_images?.[0] : cat.preview_images?.[0] || cat.image_url || (label === 'Mangoes' ? '/category-icons/color/mangoes.svg' : CATEGORY_ICONS[cat.name.split('/')[0]]);
            return (
              <li key={cat.id} className="shrink-0 w-[68px] md:w-24">
                <Link href={`/category/${cat.slug}`} prefetch={false} onClick={() => onFilter('')} aria-current={on ? 'page' : undefined} className={column}>
                  <span className={tile(on)}>
                    {img ? (
                      <img
                        src={img}
                        alt=""
                        width={68}
                        height={68}
                        loading="lazy"
                        decoding="async"
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <span aria-hidden="true" className="text-3xl">
                        {emojiFor(cat.name.split('/')[0])}
                      </span>
                    )}
                  </span>
                  <span className={caption(on)}>{label}</span>
                </Link>
              </li>
            );
          })}
          {SHELF_FILTERS.map(f => {
            const on = filter === f.key;
            return (
              <li key={f.key} className="shrink-0 w-[68px] md:w-24">
                <button type="button" aria-pressed={on} onClick={() => onFilter(f.key)} className={`w-full ${column}`}>
                  <span className={`${tile(on)} relative ${on ? '' : '!border-slate-300'} ${f.key === 'out_of_season' ? '!bg-[#efece6]' : ''}`}>
                    {f.key === 'out_of_stock' ? (
                      <>
                        <Package className="w-9 h-9 md:w-11 md:h-11 text-[#b9854a]" strokeWidth={1.4} aria-hidden="true" />
                        <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-4 h-4 md:w-5 md:h-5 rounded-full bg-[#9b1c1c] text-white text-[11px] font-black flex items-center justify-center">
                          !
                        </span>
                      </>
                    ) : (
                      <>
                        <CalendarDays className="w-9 h-9 md:w-11 md:h-11 text-[#6b6b6b]" strokeWidth={1.4} aria-hidden="true" />
                        <Leaf className="absolute bottom-2 left-2 w-5 h-5 text-[#6b6b6b] fill-[#6b6b6b]" aria-hidden="true" />
                      </>
                    )}
                  </span>
                  <span className={caption(on)}>{f.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
