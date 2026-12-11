'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import QuickViewModal from '@/components/QuickViewModal';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import OrderSuccessModal from '@/components/OrderSuccessModal';
import ScrollUI from '@/components/ScrollUI';
import SubCategoryTiles from '@/components/SubCategoryTiles';
import Breadcrumb from '@/components/Breadcrumb';
import CategorySidebar from '@/components/CategorySidebar';
import { fetchCategories, fetchProducts } from '@/lib/api';
import { FEATURED_AISLES, isComingSoon, resolveCategory } from '@/data/aisles';
import { Category, Product } from '@/types';
import { SHELF_FILTERS, ShelfFilter } from '@/lib/availability';
import { ArrowDown, SearchX, Sparkle } from 'lucide-react';

const PAGE_SIZE = 12; // products revealed per step
const FETCH_SIZE = 100; // products fetched per request (the API's maximum)

// Placeholder slug of the generic shell page (see page.tsx): the real slug is read from the URL.
const SHELL_SLUG = '_';

interface Props {
  slug: string;
  initialName: string;
}

const lastSegment = (name: string) => name.split('/').pop()!.trim();

function humanize(slug: string) {
  return slug
    .replace(/^karachi-/, '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4" aria-hidden="true">
      <div className="skeleton h-40 rounded-2xl" />
      <div className="skeleton h-3 w-1/3 rounded mt-4" />
      <div className="skeleton h-4 w-5/6 rounded mt-2" />
      <div className="skeleton h-4 w-2/3 rounded mt-1.5" />
      <div className="flex items-center justify-between mt-5">
        <div className="skeleton h-5 w-20 rounded" />
        <div className="skeleton h-9 w-16 rounded-xl" />
      </div>
    </div>
  );
}

export default function CategoryPageClient({ slug: routeSlug, initialName }: Props) {
  // Pre-built pages know their slug; the shell reads it from the address bar once mounted
  const [slug, setSlug] = useState(routeSlug === SHELL_SLUG ? '' : routeSlug);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('best_selling');
  const [filter, setFilter] = useState<ShelfFilter>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [fetchedPages, setFetchedPages] = useState(1);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [quickView, setQuickView] = useState<Product | null>(null);

  // Links may carry the bundled catalogue's slug (e.g. karachi-beverages) while the live API names the
  // same category differently (beverages): resolve by slug first, then by category name.
  const current = categoriesLoaded ? resolveCategory(categories, slug) : undefined;
  const activeSlug = current?.slug ?? slug;
  const comingSoon = !!current && isComingSoon(current.name);

  useEffect(() => {
    if (routeSlug !== SHELL_SLUG) return;
    const fromUrl = decodeURIComponent(window.location.pathname.split('/').filter(Boolean)[1] || '');
    setSlug(fromUrl);
  }, [routeSlug]);

  useEffect(() => {
    fetchCategories().then(cats => {
      setCategories(cats);
      setCategoriesLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!slug || !categoriesLoaded) return;
    if (!current || comingSoon) {
      setIsLoading(false); // unknown or upcoming category: nothing to fetch
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    fetchProducts({ category: activeSlug, sort: sortBy, availability: filter, per_page: FETCH_SIZE }).then(res => {
      if (cancelled) return;
      setProducts(res.data);
      setTotal(res.total);
      setFetchedPages(1);
      setVisible(PAGE_SIZE);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug, activeSlug, current, comingSoon, categoriesLoaded, sortBy, filter]);

  // another category starts unfiltered
  useEffect(() => {
    setFilter('');
  }, [slug]);

  const shown = products.slice(0, visible);
  const hasMoreOnServer = products.length < total;
  const hasMore = visible < products.length || hasMoreOnServer;

  // Reveal the next batch; once everything fetched is on screen, pull the next page from the store
  const loadMore = useCallback(async () => {
    if (isLoadingMore) return;
    if (visible < products.length) {
      setVisible(v => v + PAGE_SIZE);
      return;
    }
    if (!hasMoreOnServer || !current) return;
    setIsLoadingMore(true);
    const next = fetchedPages + 1;
    const res = await fetchProducts({ category: activeSlug, sort: sortBy, availability: filter, per_page: FETCH_SIZE, page: next });
    setProducts(prev => {
      const seen = new Set(prev.map(p => p.id));
      return [...prev, ...res.data.filter(p => !seen.has(p.id))];
    });
    setFetchedPages(next);
    setVisible(v => v + PAGE_SIZE);
    setIsLoadingMore(false);
  }, [isLoadingMore, visible, products.length, hasMoreOnServer, current, fetchedPages, activeSlug, sortBy, filter]);

  // Changing the sort starts again from the top of the list
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [sortBy]);

  // Infinite scroll: the button below stays as the keyboard / no-JS-observer fallback
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isLoading || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(entries => entries[0]?.isIntersecting && loadMore(), { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, isLoading, loadMore]);

  const fullName = current?.name || initialName || humanize(slug);
  const title = lastSegment(fullName);
  const groupName = fullName.includes('/') ? fullName.split('/')[0].trim() : '';

  // Sibling categories (same first segment) become quick filters between category pages
  const siblings = useMemo(() => {
    const head = (groupName || fullName).trim();
    const family = categories.filter(c => c.name.split('/')[0].trim() === head);
    const parent = family.find(c => !c.name.includes('/'));
    return { parent, children: family.filter(c => c.name.includes('/')) };
  }, [categories, fullName, groupName]);

  // Cards and sidebar: the category first, then its stocked sub-categories A–Z. Fruits (Mangoes out of season) and
  // Chicken & Meat (in the handover's own order) show all of theirs.
  const head = (groupName || fullName).trim();
  const familyItems = [
    ...(siblings.parent ? [{ cat: siblings.parent, label: head }] : []),
    ...siblings.children
      .filter(c => head === 'Chicken & Meat' || head === 'Fruits' || c.slug === activeSlug || (c.total_products ?? c.products_count ?? 1) > 0)
      .sort((a, b) => (head === 'Chicken & Meat' ? 0 : a.name.localeCompare(b.name)))
      .map(c => ({ cat: c, label: lastSegment(c.name) })),
  ];
  const filterLabel = SHELF_FILTERS.find(x => x.key === filter)?.label;
  const trail = [
    { label: head || title, href: siblings.parent ? `/category/${siblings.parent.slug}` : undefined },
    ...(groupName ? [{ label: title }] : []),
    ...(filterLabel ? [{ label: filterLabel }] : []),
  ];

  const otherAisles = FEATURED_AISLES.filter(a => a.slug !== slug && a.slug !== activeSlug).slice(0, 4);

  // Pages opened through the shell get their title once the category is known
  useEffect(() => {
    if (current) document.title = `${lastSegment(current.name)} — Fresh House`;
  }, [current]);

  // The slug matches no category (typo, deleted aisle): say so instead of showing an empty shelf
  const notFound = slug !== '' && categoriesLoaded && !current;

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header categories={categories} />
        <main id="main-content" className="flex-1 pb-20 sm:pb-8">
          <div className="max-w-xl mx-auto px-4 py-20 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <SearchX className="w-7 h-7" />
            </div>
            <h1 className="mt-5 text-2xl font-black text-slate-900">We couldn&apos;t find that category</h1>
            <p className="mt-2 text-sm text-slate-600">
              The link may be out of date. Browse the whole store or head to one of our busiest categories.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/#products-section"
                className="inline-flex items-center h-11 px-5 rounded-xl bg-fresh-700 hover:bg-fresh-800 text-white text-sm font-bold transition-colors"
              >
                Browse all products
              </Link>
              {otherAisles.slice(0, 3).map(a => (
                <Link
                  key={a.slug}
                  href={`/category/${a.slug}`}
                  className="inline-flex items-center h-11 px-5 rounded-xl bg-white border border-slate-200 hover:border-fresh-400 text-slate-800 text-sm font-semibold transition-colors"
                >
                  {a.name}
                </Link>
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header categories={categories} />
      <ScrollUI />

      <main id="main-content" className="flex-1 pb-20 sm:pb-8">
        <div className="max-w-[1200px] mx-auto px-4 pt-5">
          <Breadcrumb trail={trail} className="mb-4" />

          {/* Sidebar (categories + search) and the products, like the reference store */}
          <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7 lg:items-start">
            <CategorySidebar items={familyItems} activeSlug={activeSlug} filter={filter} onFilter={setFilter} />

            <div>
              {/* "Fruits 34 results found" and the sort menu */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-forest break-words" aria-live="polite">
                  {title}{' '}
                  {!isLoading && (!comingSoon || total > 0) && <span className="text-base font-medium text-slate-500">{total} results found</span>}
                </h1>
                <label htmlFor="category-sort" className="sr-only">
                  Sort by
                </label>
                <select
                  id="category-sort"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="h-10 w-full sm:w-52 bg-white border border-gold/60 text-sm font-medium text-charcoal rounded-lg px-3 cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="best_selling">Best Selling</option>
                  <option value="name_asc">Alphabetically, A-Z</option>
                  <option value="name_desc">Alphabetically, Z-A</option>
                  <option value="price_asc">Price, low to high</option>
                  <option value="price_desc">Price, high to low</option>
                  <option value="latest">Date, new to old</option>
                  <option value="oldest">Date, old to new</option>
                </select>
              </div>

              <div className="mb-5">
                <SubCategoryTiles items={familyItems} activeSlug={activeSlug} filter={filter} onFilter={setFilter} />
              </div>

              {/* Grid */}
              {comingSoon ? (
                <div className="rounded-2xl border border-gold bg-ivory p-2 shadow-card">
                  <div className="relative rounded-xl border border-gold px-6 py-16 text-center">
                    {['top-1.5 left-1.5 border-t-2 border-l-2 rounded-br-full', 'top-1.5 right-1.5 border-t-2 border-r-2 rounded-bl-full', 'bottom-1.5 left-1.5 border-b-2 border-l-2 rounded-tr-full', 'bottom-1.5 right-1.5 border-b-2 border-r-2 rounded-tl-full'].map(corner => (
                      <span key={corner} aria-hidden="true" className={`absolute w-8 h-8 border-gold ${corner}`} />
                    ))}
                    <p className="font-serif text-5xl md:text-6xl font-bold text-forest">Coming Soon</p>
                    <p className="mt-4 flex items-center justify-center gap-3 text-lg text-forest">
                      <Sparkle className="w-4 h-4 shrink-0 fill-gold text-gold" aria-hidden="true" />
                      Fresh {head} products are launching soon in Karachi.
                      <Sparkle className="w-4 h-4 shrink-0 fill-gold text-gold" aria-hidden="true" />
                    </p>
                  </div>
                </div>
              ) : isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : shown.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-6">
                    {shown.map((product, idx) => (
                      <div
                        key={product.id}
                        className="animate-card-entrance"
                        style={{ animationDelay: `${(idx % PAGE_SIZE) * 40}ms` }}
                      >
                        <ProductCard product={product} onQuickView={setQuickView} />
                      </div>
                    ))}
                  </div>

                  {hasMore && (
                    <div ref={sentinelRef} className="text-center mt-10">
                      <button
                        type="button"
                        onClick={loadMore}
                        disabled={isLoadingMore}
                        className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-2xl bg-white border border-slate-200 hover:border-fresh-600 hover:bg-fresh-600 hover:text-white text-slate-800 text-sm font-bold shadow-sm active:scale-95 disabled:opacity-60 transition-all duration-200 cursor-pointer group"
                      >
                        {isLoadingMore ? 'Loading…' : 'Show more'}
                        <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center bg-white rounded-3xl border border-slate-200 px-6 py-16">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                    <SearchX className="w-7 h-7" />
                  </div>
                  <h2 className="mt-4 text-lg font-black text-slate-900">
                    {filterLabel ? `Nothing in ${title} is ${filterLabel.toLowerCase()}` : `Nothing in ${title} right now`}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                    {filterLabel ? 'Pick a category card above to see everything again.' : 'This category is being restocked. Browse the whole store or jump to one of our busiest categories.'}
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <Link
                      href="/#products-section"
                      className="inline-flex items-center h-11 px-5 rounded-xl bg-fresh-700 hover:bg-fresh-800 text-white text-sm font-bold transition-colors"
                    >
                      Browse all products
                    </Link>
                    {otherAisles.slice(0, 3).map(a => (
                      <Link
                        key={a.slug}
                        href={`/category/${a.slug}`}
                        className="inline-flex items-center h-11 px-5 rounded-xl bg-white border border-slate-200 hover:border-fresh-400 text-slate-800 text-sm font-semibold transition-colors"
                      >
                        {a.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
      <CartDrawer />
      <CheckoutModal />
      <OrderSuccessModal />
      <Footer />
    </div>
  );
}
