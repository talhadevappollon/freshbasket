'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { CalendarOff, PackageX } from 'lucide-react';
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
const caption = (on: boolean) => `block text-xs md:text-[13px] leading-tight line-clamp-2 ${on ? 'font-bold text-forest' : 'font-medium text-slate-700 group-hover:text-forest'}`;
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
            const img = isParent ? CATEGORY_ICONS[label] || cat.preview_images?.[0] : cat.preview_images?.[0] || cat.image_url || CATEGORY_ICONS[cat.name.split('/')[0]];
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
            const Icon = f.key === 'out_of_stock' ? PackageX : CalendarOff;
            return (
              <li key={f.key} className="shrink-0 w-[68px] md:w-24">
                <button type="button" aria-pressed={on} onClick={() => onFilter(f.key)} className={`w-full ${column}`}>
                  <span className={tile(on)}>
                    <Icon className={`w-8 h-8 ${f.key === 'out_of_stock' ? 'text-[#9b1c1c]' : 'text-[#4a4a4a]'}`} strokeWidth={1.4} aria-hidden="true" />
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
