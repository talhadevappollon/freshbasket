'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Category } from '@/types';
import { SHELF_FILTERS, ShelfFilter } from '@/lib/availability';

const box = 'rounded-xl border border-gold overflow-hidden bg-ivory shadow-card';
const boxTitle = 'px-4 py-3 text-base font-bold text-forest bg-[#f0e9d8] border-b border-gold/60';
const row = (on: boolean, tone = 'text-charcoal') => `block w-full text-left px-4 py-2 text-[15px] cursor-pointer transition-colors hover:bg-white ${on ? `font-bold ${tone === 'text-charcoal' ? 'text-[#8a6d1f]' : tone}` : tone}`;

/** Category page sidebar: the category, its sub-categories and the availability filters, then a search box. */
export default function CategorySidebar({
  items,
  activeSlug,
  filter,
  onFilter,
}: {
  items: { cat: Category; label: string }[];
  activeSlug: string;
  filter: ShelfFilter;
  onFilter: (f: ShelfFilter) => void;
}) {
  const [q, setQ] = useState('');

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    // the header search box shows the live results
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('fb:search', { detail: term }));
  };

  return (
    <aside className="hidden lg:block space-y-5" aria-label="Categories">
      <div className={box}>
        <h2 className={boxTitle}>Categories</h2>
        <ul className="py-1.5">
          {items.map(({ cat, label }) => {
            const on = !filter && cat.slug === activeSlug;
            return (
              <li key={cat.id}>
                <Link href={`/category/${cat.slug}`} onClick={() => onFilter('')} aria-current={on ? 'page' : undefined} className={row(on)}>
                  {label}
                </Link>
              </li>
            );
          })}
          {SHELF_FILTERS.map(f => (
            <li key={f.key}>
              <button type="button" aria-pressed={filter === f.key} onClick={() => onFilter(f.key)} className={row(filter === f.key, f.key === 'out_of_stock' ? 'text-[#9b1c1c]' : 'text-slate-500')}>
                {f.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={box}>
        <h2 className={boxTitle}>Search</h2>
        <form onSubmit={search} role="search" className="flex p-3">
          <label htmlFor="sidebar-search" className="sr-only">
            Search products
          </label>
          <input
            id="sidebar-search"
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="What are you looking for?"
            className="min-w-0 flex-1 h-11 rounded-l-lg bg-white border border-[#d9cfae] px-3 text-sm outline-none focus:border-forest"
          />
          <button type="submit" aria-label="Search" className="w-11 rounded-r-lg bg-forest text-gold flex items-center justify-center cursor-pointer">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
