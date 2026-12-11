'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { flushSync } from 'react-dom';
import { useCart } from '@/context/CartContext';
import { Product, Category } from '@/types';
import { fetchProducts } from '@/lib/api';
import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import { unavailableLabel } from '@/lib/availability';
import AccountButton from '@/components/AccountButton';
import ClubCardIcon from '@/components/ClubCardIcon';
import { HELPLINE, HELPLINE_TEL } from '@/data/contact';
import MobileTabBar from '@/components/MobileTabBar';
import WhatsAppFab from '@/components/WhatsAppFab';
import { useAuth } from '@/context/AuthContext';
import { CATEGORY_ICONS, GOLD_ICONS } from '@/data/categoryIcons';
import { FEATURED_AISLES, resolveCategory } from '@/data/aisles';
import {
  ShoppingCart,
  Search,
  Phone,
  X,
  Plus,
  Menu,
  LayoutGrid,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Milk,
  Croissant,
  CupSoda,
  Baby,
  ShoppingBasket,
  Loader2,
  PackageSearch,
  Crown,
  MessageSquare,
} from 'lucide-react';

interface HeaderProps {
  categories: Category[];
}

/* ------------------------------------------------------------------ */
/* Data helpers                                                         */
/* ------------------------------------------------------------------ */

interface AisleGroup {
  key: string;
  name: string;
  parent?: Category;
  children: Category[];
  Icon: React.ComponentType<{ className?: string }>;
}

const POPULAR_SEARCHES = ['Mushrooms', 'Cheese', 'Milk', 'Honey', 'Coffee', 'Almond'];

function iconFor(name: string): AisleGroup['Icon'] {
  const n = name.toLowerCase();
  if (n.includes('dairy')) return Milk;
  if (n.includes('bakery')) return Croissant;
  if (n.includes('bever')) return CupSoda;
  if (n.includes('baby')) return Baby;
  return ShoppingBasket;
}

/**
 * Category names look like "Bakery/Bread & Loafs". Group them by the first segment so the
 * menu stays tidy whatever the API returns; standalone categories collect under "More categories".
 */
function buildGroups(categories: Category[]): AisleGroup[] {
  const map = new Map<string, { parent?: Category; children: Category[] }>();
  categories.forEach(cat => {
    const [head, ...rest] = cat.name.split('/');
    const key = head.trim();
    const entry = map.get(key) ?? { children: [] };
    if (rest.length === 0) entry.parent = cat;
    else entry.children.push(cat);
    map.set(key, entry);
  });

  const groups: AisleGroup[] = [];
  const singles: Category[] = [];
  map.forEach((entry, key) => {
    if (entry.children.length > 0) {
      groups.push({ key, name: key, parent: entry.parent, children: entry.children, Icon: iconFor(key) });
    } else if (entry.parent) {
      singles.push(entry.parent);
    }
  });
  if (singles.length > 0) {
    groups.push({ key: '__more', name: 'More categories', children: singles, Icon: ShoppingBasket });
  }
  return groups;
}

const childLabel = (cat: Category) => cat.name.split('/').slice(1).join(' / ').trim() || cat.name;

/* ------------------------------------------------------------------ */
/* Search                                                               */
/* ------------------------------------------------------------------ */

interface SearchBoxProps {
  inputRef: React.RefObject<HTMLInputElement>;
}

function SearchBox({ inputRef }: SearchBoxProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);

  // Debounced live search; ignore out-of-order responses
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      setActive(-1);
      return;
    }
    setLoading(true);
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      // shortcut: first 30 matches only (unavailable ones sort last); add a results page if searches outgrow it
      const res = await fetchProducts({ search: q, per_page: 30 });
      if (id !== requestId.current) return;
      setResults(res.data);
      setActive(-1);
      setLoading(false);
      setOpen(true);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // "/" jumps to search from anywhere (except while typing in another field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inputRef]);

  // Lets the mega menu push a popular search into the box
  useEffect(() => {
    const onFill = (e: Event) => {
      setQuery((e as CustomEvent<string>).detail);
      inputRef.current?.focus();
    };
    window.addEventListener('fb:search', onFill);
    return () => window.removeEventListener('fb:search', onFill);
  }, [inputRef]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    } else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setOpen(true);
      setActive(a => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setActive(a => (a <= 0 ? results.length - 1 : a - 1));
    } else if (e.key === 'Enter' && active >= 0 && results[active]) {
      e.preventDefault();
      router.push(`/products/${results[active].slug}`);
      setOpen(false);
    }
  };

  const showPanel = open && query.trim().length > 0;
  const showSuggestions = open && query.trim().length === 0;

  return (
    <div ref={wrapRef} className="relative w-full">
      <label htmlFor="site-search" className="sr-only">
        Search products
      </label>
      <div className="relative group">
        <Search className="w-4.5 h-4.5 md:w-5 md:h-5 text-slate-400 md:text-slate-800 group-focus-within:text-fresh-600 transition-colors absolute left-4 md:left-auto md:right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id="site-search"
          name="q"
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="site-search-results"
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `search-opt-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search fruits, veggies, dry fruits…"
          className="w-full h-10 sm:h-11 bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-fresh-500 focus:ring-4 focus:ring-fresh-500/15 pl-11 pr-11 md:pl-6 md:pr-12 rounded-xl md:rounded-full md:h-[38px] md:bg-white md:hover:bg-white md:text-[14px] text-sm text-slate-900 placeholder-slate-500 outline-none transition-all duration-200 [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 text-fresh-600 animate-spin" aria-hidden="true" />}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {(showPanel || showSuggestions) && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-menu-in">
          {showSuggestions && (
            <div className="p-4">
              <p className="text-xs font-semibold text-slate-500 mb-2.5">Popular right now</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map(term => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3.5 h-9 rounded-full bg-slate-100 hover:bg-fresh-600 hover:text-white text-slate-800 text-sm font-medium transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showPanel && (
            <>
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-600" aria-live="polite">
                {loading ? 'Searching…' : results.length ? `${results.length} matching products` : `No products match “${query.trim()}”`}
              </div>
              <ul id="site-search-results" role="listbox" className="divide-y divide-slate-100 max-h-[22rem] overflow-y-auto">
                {results.map((p, i) => (
                  <li
                    key={p.id}
                    id={`search-opt-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className={`flex items-center gap-3 px-3 py-2.5 transition-colors ${i === active ? 'bg-fresh-50' : 'hover:bg-slate-50'}`}
                  >
                    <Link href={`/products/${p.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 flex-1 min-w-0">
                      <img
                        src={p.primary_image || PLACEHOLDER_IMG}
                        alt=""
                        width={44}
                        height={44}
                        className="w-11 h-11 object-contain rounded-lg border border-slate-200 bg-white p-0.5 shrink-0"
                        loading="lazy"
                        onError={e => {
                          (e.target as HTMLImageElement).src = PLACEHOLDER_IMG;
                        }}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900 truncate">{p.name}</span>
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{p.unit}</span>
                          {p.availability !== 'out_of_season' && <span className="font-bold text-fresh-700">PKR {p.price.toLocaleString()}</span>}
                        </span>
                      </span>
                    </Link>
                    {unavailableLabel(p) ? (
                      <span
                        className={`shrink-0 h-9 px-3 rounded-lg border text-xs font-bold flex items-center ${
                          p.availability === 'out_of_season' ? 'border-[#b8a88a] bg-[#efece6] text-[#4a4a4a]' : 'border-[#9b1c1c] bg-[#fdf2f2] text-[#9b1c1c]'
                        }`}
                      >
                        {unavailableLabel(p)}
                      </span>
                    ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      aria-label={`Add ${p.name} to basket`}
                      className="shrink-0 h-9 px-3 rounded-lg bg-fresh-600 hover:bg-fresh-700 active:scale-95 text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                               */
/* ------------------------------------------------------------------ */

export default function Header({ categories }: HeaderProps) {
  const { totalItems, subtotal, setIsCartOpen } = useCart();
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { openAuth, account } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  // desktop category row: the category whose sub-categories are showing in the hover panel
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeGroupKey, setActiveGroupKey] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<string>('');
  const [bumpKey, setBumpKey] = useState(0);
  // Phones: search is a small icon; tapping it opens the search row under the logo bar until Cancel, Escape or a new page.
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevCount = useRef(totalItems);

  const groups = useMemo(() => buildGroups(categories), [categories]);
  const activeGroup = groups.find(g => g.key === activeGroupKey) ?? groups[0];

  // The category page currently shown, so its nav link can be highlighted
  const activeSlug = pathname.startsWith('/category/') ? decodeURIComponent(pathname.split('/')[2] || '') : '';

  const activeCategory = activeSlug ? resolveCategory(categories, activeSlug) : undefined;

  /** Every category opens its own page. */
  const go = useCallback(
    (slug: string) => {
      setMegaOpen(false);
      setDrawerOpen(false);
      router.push(`/category/${slug}`);
    },
    [router]
  );

  const goAllProducts = useCallback(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
    if (pathname === '/') {
      const phone = window.matchMedia('(max-width: 767px)').matches;
      document.getElementById(phone ? 'products-section-m' : 'products-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push('/#products-section');
    }
  }, [pathname, router]);

  // Condense on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // How much of the header is on screen right now, so sticky bars below it can sit flush against it
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () => document.documentElement.style.setProperty('--header-visible', `${el.offsetHeight}px`);
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, [mobileSearchOpen]);

  // Popular-search chips fill the search box; on phones the hidden search row has to open first
  useEffect(() => {
    const onFill = () => {
      if (!window.matchMedia('(max-width: 767px)').matches) return;
      flushSync(() => setMobileSearchOpen(true));
      searchInputRef.current?.focus();
    };
    window.addEventListener('fb:search', onFill);
    return () => window.removeEventListener('fb:search', onFill);
  }, []);

  // A new page closes the phone search row
  useEffect(() => {
    setMobileSearchOpen(false);
  }, [pathname]);

  // Keep anchor scrolling in sync with the real header height
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const apply = () => {
      const bar = el.querySelector<HTMLElement>('nav[aria-label="Shop by category"]');
      const hanging = bar && getComputedStyle(bar).position === 'absolute' ? bar.offsetHeight : 0;
      document.documentElement.style.setProperty('--header-offset', `${el.offsetHeight + hanging + 8}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Cart badge bump when quantity rises
  useEffect(() => {
    if (totalItems > prevCount.current) setBumpKey(k => k + 1);
    prevCount.current = totalItems;
  }, [totalItems]);

  // Escape closes whichever layer is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (megaOpen) {
        setMegaOpen(false);
        megaTriggerRef.current?.focus();
      }
      if (drawerOpen) setDrawerOpen(false);
      if (mobileSearchOpen) setMobileSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [megaOpen, drawerOpen, mobileSearchOpen]);

  // Render the row first, then focus in the same tap so phones bring up the keyboard
  const openMobileSearch = () => {
    flushSync(() => setMobileSearchOpen(true));
    searchInputRef.current?.focus();
  };

  // Drawer locks page scroll and takes focus
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
    setMenuKey(null);
  }, [pathname]);

  const openMega = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMegaOpen(true), 90);
  };
  const closeMega = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMegaOpen(false), 180);
  };

  const fillSearch = (term: string) => {
    setMegaOpen(false);
    setDrawerOpen(false);
    window.dispatchEvent(new CustomEvent('fb:search', { detail: term }));
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 pt-2 transition-colors duration-500 ${scrolled ? 'bg-transparent' : 'bg-forest'}`}
        onMouseLeave={() => {
          closeMega();
          setMenuKey(null);
        }}
        onMouseEnter={() => hoverTimer.current && clearTimeout(hoverTimer.current)}
      >
        {/* Main bar */}
        <div className="max-w-[1200px] mx-auto px-3 md:px-4">
          <div
            className={`flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-4 pl-3.5 pr-2 py-1.5 md:px-5 md:py-2.5 rounded-2xl border transition-all duration-500 ${
              scrolled
                ? 'bg-[rgba(15,46,30,0.10)] backdrop-blur-[10px] border-white/50 shadow-[0_12px_28px_-16px_rgba(8,40,24,0.3)]'
                : 'bg-forest border-transparent'
            }`}
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open category menu"
              aria-expanded={drawerOpen}
              className={`hidden md:flex lg:hidden order-1 w-11 h-11 -ml-2 rounded-xl items-center justify-center cursor-pointer transition-colors ${
                scrolled ? 'text-forest hover:bg-white/60' : 'text-gold hover:bg-white/10'
              }`}
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link
              href="/"
              onClick={e => {
                if (pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="order-2 flex items-center gap-2 group shrink-0 mr-auto md:mr-0"
              aria-label="Fresh House – home"
            >
              <span className="relative block">
                <img
                  src="/logo.png"
                  alt="Fresh House"
                  width={150}
                  height={32}
                  decoding="async"
                  className="w-auto h-[22px] min-[400px]:h-6 sm:h-7 md:h-[28px] transition-[transform,opacity] duration-500 ease-out-expo group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className={`block absolute inset-0 transition-opacity duration-500 ${
                    scrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                  style={{
                    background: 'linear-gradient(180deg,#e6c75a 0%,#d4af37 55%,#c19d2c 100%)',
                    WebkitMaskImage: 'url(/logo.png)',
                    maskImage: 'url(/logo.png)',
                    WebkitMaskSize: '100% 100%',
                    maskSize: '100% 100%',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                  }}
                />
              </span>
            </Link>

            <div
              // Desktop: nudged 28px right of centre; the nudge eases down to 0 on narrow laptops so it never crowds the Membership button.
              // Phones: hidden until the search icon is tapped, then a full row with a Cancel button.
              className={`order-4 md:order-3 w-full md:w-auto md:flex-1 md:max-w-[460px] md:mx-auto md:relative md:left-[clamp(0px,calc((100vw_-_1040px)_/_2),28px)] max-md:transition-[opacity,transform,visibility] max-md:duration-300 ${
                mobileSearchOpen
                  ? 'max-md:flex max-md:items-center max-md:gap-2'
                  : 'max-md:hidden'
              }`}
            >
              <div className="flex-1 min-w-0">
                <SearchBox inputRef={searchInputRef} />
              </div>
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className={`md:hidden shrink-0 h-10 px-1.5 text-sm font-semibold cursor-pointer ${scrolled ? 'text-forest' : 'text-gold'}`}
              >
                Cancel
              </button>
            </div>

            <div className="order-3 md:order-4 flex items-center gap-1 md:gap-2">
              {/* Gold "Fresh House Club" pill, identical at the top of the page and while scrolled */}
              <button
                type="button"
                onClick={() => router.push('/membership-plans')}
                aria-label="Fresh House Club: view membership plans"
                className="hidden min-[360px]:flex items-center gap-1 md:gap-2 h-8 md:h-10 px-[3px] md:px-1 rounded-full bg-gold text-forest hover:brightness-105 transition cursor-pointer"
              >
                <span className="hidden min-[375px]:flex w-[26px] h-[26px] md:w-8 md:h-8 rounded-full bg-gradient-to-br from-[#f3dc8b] to-[#b8922e] border border-ivory items-center justify-center">
                  <ClubCardIcon className="w-4 h-4 md:w-5 md:h-5" />
                </span>
                <span className="hidden md:inline text-[13px] font-bold whitespace-nowrap">Fresh House Club</span>
                <span className="relative h-[26px] md:h-8 px-2 md:px-3 rounded-full bg-forest text-gold text-[11px] md:text-xs font-bold flex items-center whitespace-nowrap">
                  {/* Client review option (handover 16.5): delete this crown if it looks cluttered */}
                  <Crown className="absolute -top-[11px] left-1/2 -translate-x-1/2 w-4 h-4 text-gold drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" strokeWidth={2} aria-hidden="true" />
                  Join Now
                </span>
              </button>
              <button
                type="button"
                onClick={mobileSearchOpen ? () => setMobileSearchOpen(false) : openMobileSearch}
                aria-label={mobileSearchOpen ? 'Close search' : 'Search products'}
                aria-expanded={mobileSearchOpen}
                className="md:hidden flex items-center justify-center w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 shrink-0 rounded-full border border-gold bg-ivory text-forest active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
              <AccountButton />
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label={`Open basket, ${totalItems} item${totalItems === 1 ? '' : 's'}, PKR ${subtotal.toLocaleString()}`}
                className="relative flex items-center justify-center w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 md:w-10 md:h-10 shrink-0 rounded-full border border-gold bg-ivory text-forest hover:bg-white active:scale-95 transition cursor-pointer"
              >
                <ShoppingCart className="w-[18px] h-[18px]" aria-hidden="true" />
                {/* always shown, 0 included */}
                <span
                  key={bumpKey}
                  className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1 rounded-full bg-gold text-forest border-[1.5px] border-forest ring-1 ring-gold text-xs font-black leading-none flex items-center justify-center animate-bump"
                >
                  {totalItems}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Category icon row, like the reference store: the all-categories menu, then each top-level category with its icon */}
        <nav
          aria-label="Shop by category"
          className={
            pathname !== '/'
              ? 'max-md:pb-2'
              : `max-md:absolute max-md:inset-x-0 max-md:top-full max-md:transition-[opacity,transform,visibility] max-md:duration-300 ${
                  scrolled ? 'max-md:opacity-100 max-md:translate-y-0' : 'max-md:opacity-0 max-md:-translate-y-2 max-md:invisible max-md:pointer-events-none'
                }`
          }
        >
          <div className="max-w-[1200px] mx-auto px-4 max-md:px-3 mt-0.5 max-md:mt-1.5">
          <div className={`h-[46px] px-4 max-md:h-[42px] max-md:px-1.5 flex items-center gap-3 border transition-all duration-500 ${scrolled ? 'rounded-2xl bg-white/60 backdrop-blur-[10px] border-white/60 shadow-xs' : 'rounded-t-2xl max-md:rounded-2xl bg-ivory border-transparent'}`}>
            <ul className="flex-1 min-w-0 flex items-center gap-2 max-md:gap-1 overflow-x-scroll max-md:overflow-x-auto pb-0.5 max-md:pb-0 cat-scroll">
              {FEATURED_AISLES.map(aisle => {
                const icon = CATEGORY_ICONS[aisle.name];
                const goldIcon = GOLD_ICONS[aisle.name] || icon;
                const isActive = activeCategory !== undefined && activeCategory.slug === resolveCategory(categories, aisle.slug)?.slug;
                return (
                  <li key={aisle.slug} className="shrink-0" onMouseEnter={() => setMenuKey(aisle.slug)}>
                    <Link
                      href={`/category/${aisle.slug}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`group flex items-center gap-2 max-md:gap-1.5 h-[34px] px-3 max-md:px-2 rounded-full text-[14px] max-md:text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 ${
                        isActive || menuKey === aisle.slug ? 'bg-white text-forest shadow-xs' : 'text-charcoal hover:bg-white hover:text-forest'
                      }`}
                    >
                      {/* Gold silhouette at the top of the page; the full-colour illustration on hover and once scrolled */}
                      <span className="relative block w-7 h-7 max-md:w-6 max-md:h-6 shrink-0">
                        <img
                          src={icon}
                          alt=""
                          width={28}
                          height={28}
                          decoding="async"
                          className={`w-full h-full object-contain transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute inset-0 transition-opacity duration-300 ${scrolled ? 'opacity-0' : 'opacity-100 group-hover:opacity-0'}`}
                          style={{
                            background: 'linear-gradient(160deg,#e9cd6a,#d4af37 55%,#a8861f)',
                            WebkitMask: `url(${goldIcon}) center / contain no-repeat`,
                            mask: `url(${goldIcon}) center / contain no-repeat`,
                          }}
                        />
                      </span>
                      {aisle.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          </div>
        </nav>

        {/* Hover panel: the sub-categories of the category being pointed at, with their pictures */}
        {menuKey && (() => {
          const aisle = FEATURED_AISLES.find(a => a.slug === menuKey);
          const parent = aisle ? resolveCategory(categories, aisle.slug) : undefined;
          const kids = parent
            ? categories.filter(c => (c.parent_id === parent.id || c.name.startsWith(parent.name + '/')) && c.id !== parent.id && (c.total_products ?? c.products_count ?? 1) > 0)
            : [];
          if (kids.length === 0) return null;
          return (
            // Like the reference store: the panel opens in place on the page background, inside the page width,
            // and pushes the page down (no floating band or shadow)
            <div className="hidden lg:block bg-slate-50 animate-menu-in" onMouseEnter={() => setMenuKey(menuKey)}>
              <ul className="max-w-[1200px] mx-auto px-4 pt-3 pb-5 flex flex-wrap gap-x-[10px] gap-y-3" aria-label={`${aisle?.name} sub-categories`}>
                {kids.map(k => (
                  <li key={k.id} className="w-[105px]">
                    <Link href={`/category/${k.slug}`} className="group block text-center" onClick={() => setMenuKey(null)}>
                      <span className="block h-[80px] bg-white overflow-hidden flex items-center justify-center">
                        {k.preview_images?.[0] || k.image_url ? (
                          <img src={(k.preview_images?.[0] || k.image_url) as string} alt="" loading="lazy" className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <span className="text-2xl" aria-hidden="true">🛒</span>
                        )}
                      </span>
                      <span className="block mt-2 text-[12.5px] font-medium text-forest leading-tight group-hover:underline">{childLabel(k)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}

        {/* Mega menu panel */}
        {megaOpen && groups.length > 0 && activeGroup && (
          <div
            id="mega-panel"
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-slate-100 shadow-2xl animate-menu-in"
          >
            <div className="max-w-[1200px] mx-auto px-4 py-7 grid grid-cols-12 gap-8 max-h-[calc(100vh-var(--header-offset)-1rem)] overflow-y-auto">
              {/* Groups */}
              <ul className="col-span-3 space-y-1" role="tablist" aria-label="Category groups">
                {groups.map(g => {
                  const isActive = g.key === activeGroup.key;
                  return (
                    <li key={g.key}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveGroupKey(g.key)}
                        onFocus={() => setActiveGroupKey(g.key)}
                        onClick={() => setActiveGroupKey(g.key)}
                        className={`w-full flex items-center gap-3 px-3 h-12 rounded-xl text-left transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'bg-fresh-50 text-fresh-900 shadow-[inset_3px_0_0_0_theme(colors.fresh.600)]'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            isActive ? 'bg-fresh-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <g.Icon className="w-4 h-4" />
                        </span>
                        <span className="flex-1 text-sm font-bold">{g.name}</span>
                        <ChevronRight
                          className={`w-4 h-4 transition-all duration-200 ${isActive ? 'text-fresh-700 translate-x-0.5' : 'text-slate-300'}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Sub-categories of the active group */}
              <div className="col-span-6" key={activeGroup.key} role="tabpanel">
                <div className="flex items-baseline justify-between pb-3 mb-4 border-b border-slate-100">
                  <h3 className="text-lg font-black text-slate-900">{activeGroup.name}</h3>
                  {activeGroup.parent && (
                    <Link
                      href={`/category/${activeGroup.parent.slug}`}
                      className="text-sm font-semibold text-fresh-700 hover:text-fresh-800 flex items-center gap-1 group"
                    >
                      Shop all {activeGroup.name}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </div>

                <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5">
                  {activeGroup.children.map((cat, i) => (
                    <li key={cat.id} className="animate-fade-in" style={{ animationDelay: `${i * 25}ms` }}>
                      <Link
                        href={`/category/${cat.slug}`}
                        className="flex items-center justify-between h-10 px-3 -mx-3 rounded-lg text-sm text-slate-700 hover:text-fresh-800 hover:bg-fresh-50 transition-colors group"
                      >
                        <span className="truncate">{activeGroup.key === '__more' ? cat.name : childLabel(cat)}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-fresh-600 group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2.5">People also search for</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_SEARCHES.map(term => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => fillSearch(term)}
                        className="px-3 h-8 rounded-full bg-slate-100 hover:bg-fresh-600 hover:text-white text-slate-700 text-sm font-medium transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Single featured offer */}
              <div className="col-span-3">
                <div
                  className="relative h-full min-h-[220px] rounded-2xl bg-gradient-to-br from-fresh-900 via-fresh-800 to-fresh-950 text-white p-6 flex flex-col justify-between overflow-hidden"
                  data-surface="dark"
                >
                  <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-fresh-400/20 blur-2xl animate-blob" aria-hidden="true" />
                  <div className="relative">
                    <p className="text-sm font-semibold text-emerald-200">First order with us?</p>
                    <p className="mt-1 text-2xl font-black leading-tight">10% off your basket</p>
                    <p className="mt-2 text-sm text-emerald-100/80">Use code FRESH10 at checkout. Free delivery over PKR 2,500.</p>
                  </div>
                  <button
                    type="button"
                    onClick={goAllProducts}
                    className="relative mt-5 h-11 rounded-xl bg-white text-slate-950 text-sm font-bold hover:bg-emerald-50 active:scale-[0.98] transition cursor-pointer"
                  >
                    Start shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Dim the page behind the open mega menu */}
      {megaOpen && (
        <div
          className="hidden lg:block fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px] animate-fade-in"
          onClick={() => setMegaOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile / tablet aisle drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[55]" role="dialog" aria-modal="true" aria-label="Shop by category">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[86%] max-w-sm bg-white shadow-2xl flex flex-col animate-slide-in-left">
            <div className="flex items-center justify-between px-4 h-16 border-b border-slate-100 shrink-0">
              <span className="text-lg font-black text-slate-900">Shop by category</span>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-11 h-11 -mr-2 rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3">
              <button
                type="button"
                onClick={goAllProducts}
                className="w-full flex items-center gap-3 px-3 h-12 rounded-xl text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
              >
                <span className="w-8 h-8 rounded-lg bg-fresh-600 text-white flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4" />
                </span>
                All products
              </button>

              {groups.map(g => {
                const expanded = openAccordion === g.key;
                return (
                  <div key={g.key}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenAccordion(expanded ? '' : g.key)}
                      className="w-full flex items-center gap-3 px-3 h-12 rounded-xl text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                        <g.Icon className="w-4 h-4" />
                      </span>
                      <span className="flex-1 text-left">{g.name}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out-expo ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <ul className="overflow-hidden pl-14 pr-2">
                        {g.parent && (
                          <li>
                            <button
                              type="button"
                              onClick={() => go(g.parent!.slug)}
                              className="w-full text-left h-11 text-sm font-semibold text-fresh-700 cursor-pointer"
                              tabIndex={expanded ? 0 : -1}
                            >
                              Shop all {g.name}
                            </button>
                          </li>
                        )}
                        {g.children.map(cat => (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onClick={() => go(cat.slug)}
                              className="w-full text-left h-11 text-sm text-slate-700 hover:text-fresh-700 cursor-pointer"
                              tabIndex={expanded ? 0 : -1}
                            >
                              {g.key === '__more' ? cat.name : childLabel(cat)}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="shrink-0 border-t border-slate-100 p-4 space-y-2 text-sm">
              <Link href="/track" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 text-slate-800 font-semibold h-11">
                <PackageSearch className="w-4 h-4 text-fresh-600" /> Track your order
              </Link>
              <Link href="/contact" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 text-slate-800 font-semibold h-11">
                <MessageSquare className="w-4 h-4 text-fresh-600" /> Contact us
              </Link>
              <a href={HELPLINE_TEL} className="flex items-center gap-2 text-slate-700 h-11">
                <Phone className="w-4 h-4 text-fresh-600" /> {HELPLINE}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Phone navigation and the WhatsApp button */}
      <MobileTabBar onCategories={() => setDrawerOpen(true)} categoriesOpen={drawerOpen} />
      <WhatsAppFab />
    </>
  );
}
