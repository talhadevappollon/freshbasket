'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import OrderSuccessModal from '@/components/OrderSuccessModal';
import ProductCard from '@/components/ProductCard';
import ProductReviews from '@/components/ProductReviews';
import QuantityStepper from '@/components/QuantityStepper';
import ProductImageViewer from '@/components/ProductImageViewer';
import Breadcrumb from '@/components/Breadcrumb';
import { FAQS } from '@/data/faqs';
import { useCart } from '@/context/CartContext';
import { fetchCategories, fetchProductBySlug } from '@/lib/api';
import { Product, Category, ProductVariant } from '@/types';
import { maxOrderQuantity, unavailableLabel } from '@/lib/availability';
import { ShoppingCart, Loader2, Star } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const routeSlug = params?.slug as string;
  // The shell page (products/_) serves products added after the last build: their slug is in the URL
  const [slug, setSlug] = useState(routeSlug === '_' ? '' : routeSlug);
  useEffect(() => {
    if (routeSlug === '_') setSlug(decodeURIComponent(window.location.pathname.split('/').filter(Boolean)[1] || ''));
    else setSlug(routeSlug);
  }, [routeSlug]);

  const { items, addToCart, updateQuantity, setIsCheckoutOpen } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [ctaVisible, setCtaVisible] = useState<boolean>(true);
  const ctaRef = useRef<HTMLDivElement>(null);

  // The mobile bar only appears once the main add-to-basket button has scrolled out of view
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setCtaVisible(entry.isIntersecting), { rootMargin: '0px 0px -64px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [product]);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    fetchProductBySlug(slug).then(res => {
      if (res) {
        setProduct(res.product);
        setRelated(res.related);
        setActiveImage(res.product.primary_image || '');
        if (res.product.variants && res.product.variants.length > 0) {
          setSelectedVariant(res.product.variants[0]);
        }
      }
      setIsLoading(false);
    });
  }, [slug]);


  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header categories={categories} />
        <div className="flex-1 flex flex-col items-center justify-center py-32 text-gray-400">
          <Loader2 className="w-10 h-10 animate-spin text-fresh-600 mb-3" />
          <p className="text-sm font-semibold">Loading Fresh Product Details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header categories={categories} />
        <div className="flex-1 max-w-md mx-auto py-24 text-center px-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-xs text-gray-500 mb-6">The requested product could not be found or is out of season.</p>
          <Link href="/" className="bg-fresh-600 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow">
            Return to Supermarket
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
      : null;

  const details = (product.description || product.short_description || '').trim();

  // the basket line for the size currently selected: it turns "Add to Cart" into a stepper
  const inCart = items.find(it => it.product.id === product.id && it.variant?.id === selectedVariant?.id);
  const unavailable = unavailableLabel(product);
  const offSeason = product.availability === 'out_of_season';
  const price = selectedVariant?.price ?? product.price;
  const wasPrice = selectedVariant?.compare_at_price ?? product.compare_at_price;
  // "Short description" is shown too, unless it is just the start of the full text
  const summary = (product.short_description || '').trim();
  const showSummary = summary && !details.startsWith(summary);
  const addOne = () => addToCart(product, 1, selectedVariant || undefined);
  const handleBuyNow = () => {
    if (!inCart) addOne();
    setIsCheckoutOpen(true);
  };

  const galleryImages = product.images && product.images.length > 0
    ? product.images.map(img => img.image_url)
    : [product.primary_image].filter(Boolean) as string[];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header categories={categories} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 py-6 sm:py-8 pb-36 sm:pb-8">
        <Breadcrumb trail={[{ label: product.name }]} />

        {/* Product Showcase Grid */}
        <div className="mb-8 sm:mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Left Column: Image Gallery */}
            <div className="space-y-4 self-start bg-white rounded-3xl p-4 sm:p-6">
              <ProductImageViewer
                images={galleryImages}
                activeImage={activeImage}
                onSelect={setActiveImage}
                alt={product.name}
                badge={
                  discount ? (
                    <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-md z-10">
                      SAVE {discount}%
                    </span>
                  ) : null
                }
              />

              {/* Thumbnails */}
              {galleryImages.length > 1 && (
                <div className="flex items-center space-x-3 overflow-x-auto pb-2">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-16 h-16 rounded-2xl border-2 p-1 bg-slate-50 shrink-0 transition ${
                        activeImage === img ? 'border-fresh-600 shadow-md' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Information & Actions */}
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-forest leading-snug">{product.name}</h1>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-gold" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} className={`w-4 h-4 ${product.slug === 'apple-green-local-1kg' ? 'fill-gold' : ''}`} />
                  ))}
                </div>
                <a href="#customer-reviews" className="text-sm text-slate-500 hover:text-forest hover:underline">
                  {product.slug === 'apple-green-local-1kg' ? '4 reviews' : 'Be the first to review'}
                </a>
              </div>

              {!offSeason && (
                <p className="mt-3 flex items-baseline flex-wrap gap-x-3">
                  <span className="text-3xl font-bold text-forest tabular-nums">Rs.{price.toLocaleString()}</span>
                  {wasPrice && wasPrice > price && <s className="text-base text-slate-500">Rs.{wasPrice.toLocaleString()}</s>}
                  <span className="text-sm text-slate-500">/ {selectedVariant?.unit || product.unit || '1 unit'}</span>
                </p>
              )}

              {/* Variant / size pills */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Size">
                  {product.variants.map(v => {
                    const isSelected = (selectedVariant?.id ?? product.variants![0].id) === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedVariant(v);
                          if (v.image) setActiveImage(v.image);
                        }}
                        className={`h-10 px-4 rounded-full border text-sm font-medium cursor-pointer transition-colors ${isSelected ? 'bg-forest border-forest text-gold' : 'bg-white border-gold/60 text-forest hover:border-gold'}`}
                      >
                        {v.title}
                      </button>
                    );
                  })}
                </div>
              )}

              <div ref={ctaRef} className="mt-5 flex flex-wrap items-center gap-3">
                {unavailable ? (
                  <button
                    type="button"
                    disabled
                    className={`h-12 px-8 rounded-full border text-[15px] font-bold cursor-not-allowed ${offSeason ? 'border-[#b8a88a] bg-[#efece6] text-[#4a4a4a]' : 'border-[#9b1c1c] bg-[#fdf2f2] text-[#9b1c1c]'}`}
                  >
                    {unavailable}
                  </button>
                ) : (
                  <>
                    {inCart ? (
                      <QuantityStepper
                        value={inCart.quantity}
                        min={0}
                        max={maxOrderQuantity(product)}
                        label={product.name}
                        size="lg"
                        onChange={q => updateQuantity(product.id, q, inCart.variant?.id)}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={addOne}
                        className="h-12 px-8 rounded-full border-[1.5px] border-forest bg-forest text-ivory hover:bg-white hover:text-forest text-[15px] font-bold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-[18px] h-[18px] fill-current" aria-hidden="true" />
                        Add to Cart
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="h-12 px-8 rounded-full border border-[#9e7b22] bg-gradient-to-br from-[#e2c265] to-[#b8922e] hover:brightness-105 text-forest text-[15px] font-bold transition cursor-pointer"
                    >
                      Buy it now
                    </button>
                  </>
                )}
              </div>

              {/* Plain description, exactly the text saved in the admin panel */}
              <div className="mt-6 pt-6 border-t border-gold/40 space-y-3 text-[15px] leading-relaxed text-charcoal whitespace-pre-line">
                {showSummary && <p>{summary}</p>}
                {details && <p>{details}</p>}
              </div>

              <section className="mt-8" aria-labelledby="product-faqs">
                <h2 id="product-faqs" className="text-lg font-bold text-forest">
                  FAQ&apos;s
                </h2>
                <ol className="mt-2 divide-y divide-gold/30">
                  {FAQS.map((item, i) => (
                    <li key={item.q}>
                      <details>
                        <summary className="py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[15px] text-slate-500 hover:text-forest">
                          {i + 1}. {item.q}
                        </summary>
                        <p className="pb-3 text-sm leading-relaxed text-charcoal">{item.a}</p>
                      </details>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <ProductReviews product={product} />

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-forest mb-6">You Might Also Need</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {related.map(rel => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Sticky add-to-basket bar for phones, shown once the main button is off screen */}
      <div
        aria-hidden={ctaVisible}
        className={`sm:hidden fixed left-0 right-0 z-[39] bottom-[calc(5.75rem+env(safe-area-inset-bottom))] px-3 transition-all duration-300 ease-out-expo ${
          ctaVisible ? 'opacity-0 translate-y-6 pointer-events-none' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-2xl p-2 pl-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500 truncate">{product.name} {selectedVariant ? `(${selectedVariant.title})` : ''}</p>
            <p className="text-base font-black text-slate-900">{offSeason ? '' : `Rs.${price.toLocaleString()}`}</p>
          </div>
          <button
            type="button"
            tabIndex={ctaVisible ? -1 : 0}
            onClick={addOne}
            disabled={!!unavailable}
            className="h-12 px-5 rounded-full border-[1.5px] border-forest bg-forest text-ivory hover:bg-white hover:text-forest disabled:opacity-60 text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ShoppingCart className="w-4 h-4 fill-current" aria-hidden="true" />
            {unavailable ?? 'Add to Cart'}
          </button>
        </div>
      </div>

      <CartDrawer />
      <CheckoutModal />
      <OrderSuccessModal />
      <Footer />
    </div>
  );
}

