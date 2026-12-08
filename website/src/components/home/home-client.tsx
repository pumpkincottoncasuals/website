'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { ProductCard } from '@/components/product/product-card';
import { useStore } from '@/context/store-context';
import {
  ArrowRight,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from 'lucide-react';

interface HomeClientProps {
  products: Product[];
}

interface HeroSlide {
  id: string;
  title: string;
  tagline: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  image?: string;
  badge: string;
  discount: string;
}

interface CategoryCard {
  id: string;
  name: string;
  countLabel: string;
  href: string;
  image: string;
}

type HomeTab = 'all' | 'girls' | 'boys' | 'frocks' | 'suits';

export function HomeClient({ products }: HomeClientProps) {
  const { showToast } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<HomeTab>('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Flash sale countdown timer
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 48 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const catalogStats = useMemo(() => {
    const girls = products.filter((p) => p.category === 'girls');
    const boys = products.filter((p) => p.category === 'boys');
    const frocks = products.filter((p) => p.name.toLowerCase().includes('frock'));
    const suits = products.filter((p) => {
      const lower = p.name.toLowerCase();
      return lower.includes('suit') || lower.includes('romper');
    });
    const sinker = products.filter((p) => p.name.toLowerCase().includes('sinker'));
    const interlock = products.filter((p) => p.name.toLowerCase().includes('interlock'));

    const prices = products.map((p) => p.price).filter((p) => p > 0);
    const discounts = products.map((p) => p.discountPercent).filter((d) => d > 0);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const maxDiscount = discounts.length > 0 ? Math.max(...discounts) : 0;
    const totalVariants = products.reduce(
      (sum, p) => sum + (p.variants?.length ?? 1),
      0
    );

    const seasons = Array.from(
      new Set(products.map((p) => p.season).filter(Boolean))
    );
    const seasonLabel = seasons.length > 0 ? seasons.join(' & ') : 'Kids';

    return {
      girls,
      boys,
      frocks,
      suits,
      sinker,
      interlock,
      minPrice,
      maxPrice,
      maxDiscount,
      totalVariants,
      seasonLabel,
    };
  }, [products]);

  const heroSlides: HeroSlide[] = useMemo(() => {
    if (products.length === 0) {
      return [
        {
          id: 'default',
          title: 'Pumkin Cotton Casuals Kids Collection',
          tagline: 'SOFT KNITS • FULL SLEEVES • EVERYDAY COMFORT',
          description:
            'Explore our active collection of kids frocks, night suits, rompers, and casual sets.',
          ctaText: 'Browse Shop',
          ctaLink: '/shop',
          secondaryCtaText: 'View Boutique',
          secondaryCtaLink: '/boutique/new-arrivals-up-to-14y',
          badge: 'KIDS CASUALS',
          discount: 'SHOP NOW',
        },
      ];
    }

    const {
      girls,
      boys,
      minPrice,
      maxDiscount,
      totalVariants,
      seasonLabel,
    } = catalogStats;

    const topProduct =
      [...products].sort((a, b) => b.discountPercent - a.discountPercent)[0] ??
      products[0];

    const featuredGirl =
      girls.find((p) => p.images.length > 0 && p.id !== topProduct.id) ??
      girls[0] ??
      topProduct;

    const featuredBoy =
      boys.find((p) => p.images.length > 0 && p.id !== topProduct.id) ??
      boys[0] ??
      topProduct;

    const slides: HeroSlide[] = [
      {
        id: 'collection-overview',
        title: `${seasonLabel} Kids Casuals — ${products.length} Active Styles`,
        tagline: 'SINKER • INTERLOCK • POLLYFIL • FULL SLEEVES',
        description: `Shop ${products.length} kids outfits across ${totalVariants} size & color variants. Full-sleeve frocks, night suits, rompers & front-open sets starting at ₹${minPrice}.`,
        ctaText: `Shop Girls (${girls.length})`,
        ctaLink: '/shop?category=girls',
        secondaryCtaText: `Shop Boys (${boys.length})`,
        secondaryCtaLink: '/shop?category=boys',
        image: topProduct.images[0],
        badge: `${seasonLabel.toUpperCase()} COLLECTION`,
        discount: maxDiscount > 0 ? `UP TO ${maxDiscount}% OFF` : `FROM ₹${minPrice}`,
      },
    ];

    if (featuredGirl) {
      slides.push({
        id: `girl-${featuredGirl.id}`,
        title: featuredGirl.name,
        tagline: `GIRLS ${featuredGirl.season?.toUpperCase() || 'CASUALS'} • ${featuredGirl.colors.length} COLORS • SIZES ${featuredGirl.sizes.slice(0, 3).join(', ')}`,
        description: `${featuredGirl.description} Available now at ₹${featuredGirl.price} (MRP ₹${featuredGirl.originalPrice}).`,
        ctaText: 'View Outfit',
        ctaLink: `/product/${featuredGirl.slug}`,
        secondaryCtaText: `All Girls Wear (${girls.length})`,
        secondaryCtaLink: '/shop?category=girls',
        image: featuredGirl.images[0],
        badge: 'GIRLS SPOTLIGHT',
        discount:
          featuredGirl.discountPercent > 0
            ? `${featuredGirl.discountPercent}% OFF • ₹${featuredGirl.price}`
            : `₹${featuredGirl.price}`,
      });
    }

    if (featuredBoy) {
      slides.push({
        id: `boy-${featuredBoy.id}`,
        title: featuredBoy.name,
        tagline: `BOYS ${featuredBoy.season?.toUpperCase() || 'CASUALS'} • ${featuredBoy.colors.length} COLORS • SIZES ${featuredBoy.sizes.slice(0, 3).join(', ')}`,
        description: `${featuredBoy.description} Available now at ₹${featuredBoy.price} (MRP ₹${featuredBoy.originalPrice}).`,
        ctaText: 'View Outfit',
        ctaLink: `/product/${featuredBoy.slug}`,
        secondaryCtaText: `All Boys Wear (${boys.length})`,
        secondaryCtaLink: '/shop?category=boys',
        image: featuredBoy.images[0],
        badge: 'BOYS SPOTLIGHT',
        discount:
          featuredBoy.discountPercent > 0
            ? `${featuredBoy.discountPercent}% OFF • ₹${featuredBoy.price}`
            : `₹${featuredBoy.price}`,
      });
    }

    return slides;
  }, [products, catalogStats]);

  // Slide carousel auto-rotation
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(slideInterval);
  }, [heroSlides.length]);

  const categoryCards: CategoryCard[] = useMemo(() => {
    const { girls, boys, frocks, suits, sinker, interlock } = catalogStats;
    const candidates: Array<{
      id: string;
      name: string;
      items: Product[];
      href: string;
    }> = [
      { id: 'girls', name: 'Girls Fashion', items: girls, href: '/shop?category=girls' },
      { id: 'boys', name: 'Boys Casuals', items: boys, href: '/shop?category=boys' },
      { id: 'frocks', name: 'Frocks & Dresses', items: frocks, href: '/shop?q=frock' },
      { id: 'suits', name: 'Suits & Rompers', items: suits, href: '/shop?q=suit' },
      { id: 'sinker', name: 'Sinker Fabric', items: sinker, href: '/shop?q=sinker' },
      { id: 'interlock', name: 'Interlock Knits', items: interlock, href: '/shop?q=interlock' },
    ];

    return candidates
      .filter((c) => c.items.length > 0 && c.items.some((p) => p.images.length > 0))
      .map((c) => {
        const imgProduct = c.items.find((p) => p.images.length > 0) ?? c.items[0];
        return {
          id: c.id,
          name: c.name,
          countLabel: `${c.items.length} ${c.items.length === 1 ? 'Style' : 'Styles'}`,
          href: c.href,
          image: imgProduct.images[0],
        };
      });
  }, [catalogStats]);

  const filteredProducts = useMemo(() => {
    if (activeTab === 'all') return products;
    if (activeTab === 'girls') return catalogStats.girls;
    if (activeTab === 'boys') return catalogStats.boys;
    if (activeTab === 'frocks') return catalogStats.frocks;
    if (activeTab === 'suits') return catalogStats.suits;
    return products;
  }, [activeTab, products, catalogStats]);

  const spotlightProduct = useMemo(() => {
    return (
      products.find((p) => p.images.length > 0 && p.name.toLowerCase().includes('frock')) ??
      products.find((p) => p.images.length > 0) ??
      null
    );
  }, [products]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address');
      return;
    }
    setIsSubscribed(true);
    showToast('Thank you! Check your inbox for 15% discount code FIRSTPUMPKIN');
  };

  const safeSlideIndex = currentSlide % heroSlides.length;

  return (
    <div className="flex flex-col w-full bg-white">
      {/* 1. HERO BANNER CAROUSEL */}
      <section className="relative w-full overflow-hidden bg-[#F8F8F8] border-b border-[#DADADA]">
        <div className="relative mx-auto max-w-[1280px]">
          {heroSlides.map((slide, index) => {
            const isActive = index === safeSlideIndex;
            return (
              <div
                key={slide.id}
                className={`transition-opacity duration-400 ease ${
                  isActive ? 'block opacity-100' : 'hidden opacity-0'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 items-center min-h-[380px] sm:min-h-[440px] px-6 lg:px-12 py-8 gap-8">
                  {/* Left Content */}
                  <div className="flex flex-col items-start z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="rounded-xs bg-[#FF7043] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {slide.badge}
                      </span>
                      <span className="text-[11px] font-bold text-[#DD5808]">
                        {slide.discount}
                      </span>
                    </div>

                    <span className="text-xs font-bold uppercase tracking-wider text-[#757575] mb-1">
                      {slide.tagline}
                    </span>

                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#212121] leading-tight tracking-tight mb-3">
                      {slide.title}
                    </h1>

                    <p className="text-sm text-[#575757] leading-relaxed max-w-md mb-6">
                      {slide.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={slide.ctaLink}
                        className="inline-flex items-center gap-2 rounded-xs bg-[#6FC341] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#5bb32f] transition-colors"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={slide.secondaryCtaLink}
                        className="inline-flex items-center rounded-xs border border-[#363636] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#363636] hover:bg-white transition-colors"
                      >
                        {slide.secondaryCtaText}
                      </Link>
                    </div>
                  </div>

                  {/* Right Image */}
                  <div className="relative h-[280px] sm:h-[360px] w-full rounded-md overflow-hidden border border-[#DADADA] bg-white shadow-xs">
                    {slide.image ? (
                      <Image
                        src={slide.image}
                        alt={slide.title}
                        fill
                        priority={index === 0}
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-[#757575]">
                        Pumkin Cotton Casuals
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  </div>
                </div>
              </div>
            );
          })}

          {heroSlides.length > 1 && (
            <>
              <button
                onClick={() =>
                  setCurrentSlide((prev) =>
                    prev === 0 ? heroSlides.length - 1 : prev - 1
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#363636] shadow-sm hover:bg-white transition-all"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() =>
                  setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#363636] shadow-sm hover:bg-white transition-all"
                aria-label="Next Slide"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                {heroSlides.map((slide, i) => (
                  <button
                    key={slide.id}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === safeSlideIndex ? 'w-6 bg-[#6FC341]' : 'w-2 bg-[#D4D4D4]'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 2. CIRCULAR CATEGORY GRID (Driven by real Supabase product groups) */}
      {categoryCards.length > 0 && (
        <section className="py-8 bg-white border-b border-[#F5F5F5]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 pb-2 border-b border-[#F5F5F5]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7043]">
                  DISCOVER COLLECTIONS
                </span>
                <h2 className="text-[24px] font-normal text-[#363636] leading-[28px] mt-0.5">
                  Shop by Children&apos;s Category
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold text-[#146AFF] hover:underline flex items-center gap-1 mt-2 sm:mt-0"
              >
                <span>Explore All Categories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-6">
              {categoryCards.map((cat) => (
                <Link
                  key={cat.id}
                  href={cat.href}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative h-20 w-20 sm:h-28 sm:w-28 overflow-hidden rounded-full border-2 border-[#DADADA] bg-[#F8F8F8] p-1 transition-all duration-300 group-hover:border-[#6FC341] group-hover:scale-105">
                    <div className="relative h-full w-full overflow-hidden rounded-full">
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <span className="mt-2.5 text-[14px] font-medium text-[#363636] group-hover:text-[#146AFF] transition-colors leading-tight">
                    {cat.name}
                  </span>
                  <span className="text-[11px] text-[#757575] mt-0.5">
                    {cat.countLabel}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. FLASH DEAL OF THE DAY COUNTDOWN BANNER */}
      <section className="bg-gradient-to-r from-[#FFF3E0] via-[#FFE0B2] to-[#FFCCBC] py-4 border-y border-[#FFE082]">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF7043] text-white">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#D84315] uppercase tracking-wide">
                  ⚡ Deal of the Day
                </span>
                <span className="rounded-xs bg-[#FC3B3B] px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {catalogStats.maxDiscount > 0
                    ? `Up to ${catalogStats.maxDiscount}% OFF`
                    : 'Limited Time'}
                </span>
              </div>
              <p className="text-xs text-[#575757]">
                {catalogStats.minPrice > 0
                  ? `${catalogStats.seasonLabel} styles starting at ₹${catalogStats.minPrice}. Extra 15% OFF above ₹499 with code `
                  : 'Extra 15% OFF on orders above ₹499 with code '}
                <strong className="text-[#212121]">FIRSTPUMPKIN</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-[#212121]">
            <span className="text-[11px] uppercase tracking-wider text-[#757575]">
              Ends in:
            </span>
            <div className="flex items-center gap-1">
              <span className="rounded-xs bg-[#212121] px-2 py-1 text-white font-mono">
                {String(timeLeft.hours).padStart(2, '0')}h
              </span>
              <span>:</span>
              <span className="rounded-xs bg-[#212121] px-2 py-1 text-white font-mono">
                {String(timeLeft.minutes).padStart(2, '0')}m
              </span>
              <span>:</span>
              <span className="rounded-xs bg-[#212121] px-2 py-1 text-white font-mono text-[#FF7043]">
                {String(timeLeft.seconds).padStart(2, '0')}s
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS & TABS SECTION */}
      <section className="py-10 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-3 border-b border-[#D4D4D4] gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#208833]">
                LIVE FROM OUR CATALOGUE
              </span>
              <h2 className="text-[24px] font-normal text-[#363636] leading-[28px] mt-0.5">
                Featured {catalogStats.seasonLabel} Casuals
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[
                { id: 'all' as const, label: `All Styles (${products.length})` },
                { id: 'girls' as const, label: `Girls (${catalogStats.girls.length})` },
                { id: 'boys' as const, label: `Boys (${catalogStats.boys.length})` },
                { id: 'frocks' as const, label: `Frocks (${catalogStats.frocks.length})` },
                { id: 'suits' as const, label: `Suits & Rompers (${catalogStats.suits.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xs px-3.5 py-1.5 font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#363636] text-white shadow-xs'
                      : 'border border-[#DADADA] bg-white text-[#575757] hover:border-[#6FC341]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4-column product grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.slice(0, 8).map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 4} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-[#DADADA] bg-[#FAFAFA] py-12 text-center text-sm text-[#757575]">
              No products found in this category right now.
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xs border border-[#363636] bg-white px-8 py-2.5 text-xs font-bold uppercase tracking-wider text-[#363636] hover:bg-[#363636] hover:text-white transition-colors"
            >
              <span>View Full Catalogue ({products.length} Styles)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. BOUTIQUE SPOTLIGHT BANNER */}
      <section className="bg-[#FAF8F5] py-10 border-y border-[#DADADA]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="relative aspect-16/10 w-full overflow-hidden rounded-md border border-[#DADADA] bg-white">
              {spotlightProduct?.images[0] ? (
                <Image
                  src={spotlightProduct.images[0]}
                  alt={spotlightProduct.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-[#757575]">
                  Pumkin Cotton Casuals
                </div>
              )}
              <div className="absolute top-4 left-4 rounded-xs bg-[#FF7043] px-2.5 py-1 text-xs font-bold text-white uppercase">
                {catalogStats.seasonLabel} Spotlight
              </div>
            </div>

            <div className="flex flex-col items-start">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#07457D]">
                REAL FABRICS &amp; FIT
              </span>
              <h3 className="mt-1 text-2xl font-bold text-[#212121]">
                Sinker, Interlock &amp; Pollyfil {catalogStats.seasonLabel} Wear
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#575757]">
                {products.length > 0
                  ? `Explore ${products.length} active styles across ${catalogStats.totalVariants} color & size variants, priced from ₹${catalogStats.minPrice} to ₹${catalogStats.maxPrice}. Crafted with full sleeves, ruffled hems, and playful all-over prints.`
                  : 'Explore soft full-sleeve frocks, night suits, rompers, and front-open sets crafted for everyday comfort.'}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 w-full text-xs text-[#363636]">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-[#208833] shrink-0" />
                  <span>Soft Sinker &amp; Interlock knits</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-[#208833] shrink-0" />
                  <span>Full-sleeve {catalogStats.seasonLabel.toLowerCase()} warmth</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-[#208833] shrink-0" />
                  <span>All-over &amp; chest prints</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-[#208833] shrink-0" />
                  <span>
                    {catalogStats.maxDiscount > 0
                      ? `Up to ${catalogStats.maxDiscount}% off MRP`
                      : 'Everyday value pricing'}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Link
                  href="/boutique/new-arrivals-up-to-14y"
                  className="rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors"
                >
                  Explore Boutique
                </Link>
                <Link
                  href="/shop"
                  className="text-xs font-semibold text-[#146AFF] hover:underline"
                >
                  Browse All {products.length} Styles →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SIGNUP BANNER */}
      <section className="bg-[#D9F3F4] py-8 border-t border-[#B2EBF2]">
        <div className="mx-auto max-w-[1012px] px-4 text-center">
          <span className="rounded-xs bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#07457D] shadow-2xs">
            Join The Pumkin Club
          </span>
          <h3 className="mt-2 text-xl font-bold text-[#212121]">
            Get 15% OFF on Your First Order Above ₹499
          </h3>
          <p className="mt-1 text-xs text-[#484848] max-w-md mx-auto">
            Subscribe for new {catalogStats.seasonLabel.toLowerCase()} arrivals, restock alerts, and exclusive member offers.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-4 flex max-w-md mx-auto gap-2">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-[3px] border border-white bg-white px-3 py-2 text-xs text-[#363636] outline-none placeholder-[#959595] focus:border-[#146AFF]"
              disabled={isSubscribed}
            />
            <button
              type="submit"
              disabled={isSubscribed}
              className="inline-block rounded-xs bg-[#6FC341] px-5 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white border-none hover:bg-[#5fb535] transition-colors shrink-0 disabled:bg-[#9E9E9E]"
            >
              {isSubscribed ? 'Subscribed!' : 'Subscribe'}
            </button>
          </form>

          {isSubscribed && (
            <p className="mt-2 text-xs text-[#208833] font-medium">
              ✓ Promo code <strong className="font-bold">FIRSTPUMPKIN</strong> has been activated for your bag!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
