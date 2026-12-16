'use client';

import React, { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';

export function useInitialSkeletonDelay(ms: number = 350) {
  const [isDelayActive, setIsDelayActive] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsDelayActive(false), ms);
    return () => clearTimeout(timer);
  }, [ms]);

  return isDelayActive;
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-[5px] border border-[#DADADA] bg-white p-[6px] pb-[15px]">
      <div>
        <div className="aspect-4/5 w-full overflow-hidden rounded-[4px]">
          <Skeleton height="100%" width="100%" borderRadius={4} className="block leading-none" />
        </div>
        <div className="mt-2.5 px-1 space-y-1.5">
          <Skeleton width="42%" height={12} />
          <Skeleton width="88%" height={15} />
          <div className="flex items-center gap-2 pt-0.5">
            <Skeleton width={56} height={18} />
            <Skeleton width={42} height={13} />
          </div>
          <div className="flex gap-1 pt-1">
            <Skeleton width={28} height={20} />
            <Skeleton width={28} height={20} />
            <Skeleton width={28} height={20} />
          </div>
        </div>
      </div>
      <div className="mt-3 px-1">
        <Skeleton height={32} width="100%" borderRadius={3} />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 8,
  className = 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4',
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="w-full bg-white pb-14">
      {/* Hero Banner Skeleton */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-4">
        <div className="overflow-hidden rounded-md border border-[#E0E0E0] bg-[#FAFAFA] p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <Skeleton width={130} height={22} borderRadius={12} />
              <Skeleton width="85%" height={34} />
              <Skeleton width="70%" height={34} />
              <Skeleton width="90%" height={16} count={2} />
              <div className="flex gap-3 pt-2">
                <Skeleton width={140} height={40} borderRadius={3} />
                <Skeleton width={130} height={40} borderRadius={3} />
              </div>
            </div>
            <div className="aspect-4/3 w-full rounded-md overflow-hidden">
              <Skeleton height="100%" width="100%" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Strip Skeleton */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 mt-10">
        <div className="flex items-center justify-between mb-4">
          <Skeleton width={200} height={24} />
          <Skeleton width={90} height={16} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-md border border-[#E0E0E0] p-3 text-center space-y-2">
              <div className="aspect-square w-full overflow-hidden rounded-md">
                <Skeleton height="100%" width="100%" />
              </div>
              <Skeleton width="70%" height={14} className="mx-auto" />
              <Skeleton width="45%" height={11} className="mx-auto" />
            </div>
          ))}
        </div>
      </div>

      {/* Featured Products Grid Skeleton */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Skeleton width={220} height={26} />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} width={76} height={30} borderRadius={3} />
            ))}
          </div>
        </div>
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

export function ShopCatalogueGridSkeleton({
  gridColumns = 4,
  count = 8,
}: {
  gridColumns?: 3 | 4;
  count?: number;
}) {
  return (
    <ProductGridSkeleton
      count={count}
      className={`grid grid-cols-2 ${
        gridColumns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-3 xl:grid-cols-4'
      } gap-4`}
    />
  );
}

export function ShopPageSkeleton() {
  return (
    <div className="w-full bg-white pb-16">
      {/* Header Banner */}
      <div className="border-b border-[#DADADA] bg-[#F8F8F8] py-6">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-2">
          <Skeleton width={180} height={14} />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton width={220} height={28} />
              <Skeleton width={280} height={14} />
            </div>
            <Skeleton width={200} height={18} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-6">
        <div className="flex items-center justify-between border-b border-[#DADADA] pb-3 mb-6">
          <Skeleton width={110} height={30} />
          <div className="flex items-center gap-3">
            <Skeleton width={64} height={30} />
            <Skeleton width={160} height={30} />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Desktop Sidebar Skeleton */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-6">
            {Array.from({ length: 4 }).map((_, sectionIdx) => (
              <div key={sectionIdx} className="space-y-2.5 border-b border-[#F5F5F5] pb-5">
                <Skeleton width={120} height={16} />
                <div className="space-y-2">
                  <Skeleton width="80%" height={14} />
                  <Skeleton width="65%" height={14} />
                  <Skeleton width="72%" height={14} />
                </div>
              </div>
            ))}
          </aside>

          {/* Product Grid Skeleton */}
          <main className="flex-1 min-w-0">
            <ShopCatalogueGridSkeleton count={8} />
          </main>
        </div>
      </div>
    </div>
  );
}

export function BoutiquePageSkeleton() {
  return (
    <div className="w-full bg-white pb-16">
      <div className="border-b border-[#DADADA] bg-[#FAFAFA] py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-3">
          <Skeleton width={220} height={14} />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-xl w-full">
              <Skeleton width={180} height={20} />
              <Skeleton width="75%" height={30} />
              <Skeleton width="90%" height={16} />
            </div>
            <Skeleton width={260} height={68} borderRadius={6} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-8">
        <div className="flex items-center justify-between border-b border-[#DADADA] pb-3 mb-6">
          <Skeleton width={200} height={14} />
          <Skeleton width={180} height={14} />
        </div>
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="w-full bg-white pb-16">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#F5F5F5] bg-[#F8F8F8] py-2.5">
        <div className="mx-auto w-full max-w-[1012px] px-4">
          <Skeleton width={280} height={14} />
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="mx-auto w-full max-w-[1012px] px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-0">
          {/* Left Column: Image Gallery */}
          <div className="w-full lg:w-[506px] lg:pr-6">
            <div className="aspect-4/5 w-full overflow-hidden rounded-[12px] border border-[#DADADA]">
              <Skeleton height="100%" width="100%" />
            </div>
            <div className="mt-3 flex gap-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} width={56} height={68} borderRadius={4} />
              ))}
            </div>
          </div>

          {/* Right Column: Product Info */}
          <div className="space-y-4 lg:pl-4">
            <Skeleton width={110} height={14} />
            <Skeleton width="90%" height={26} />
            <Skeleton width="65%" height={26} />
            <div className="flex items-center gap-3">
              <Skeleton width={70} height={22} />
              <Skeleton width={120} height={16} />
            </div>
            <div className="border-y border-[#F0F0F0] py-4 space-y-2">
              <Skeleton width={150} height={30} />
              <Skeleton width={180} height={14} />
            </div>
            <div className="space-y-2">
              <Skeleton width={100} height={14} />
              <div className="flex gap-2">
                <Skeleton width={32} height={32} circle />
                <Skeleton width={32} height={32} circle />
                <Skeleton width={32} height={32} circle />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton width={120} height={14} />
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} width={44} height={34} borderRadius={3} />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Skeleton width="50%" height={44} borderRadius={3} />
              <Skeleton width="50%" height={44} borderRadius={3} />
            </div>
            <Skeleton width="100%" height={76} borderRadius={6} />
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-12 border-t border-[#DADADA] pt-8">
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1.5">
              <Skeleton width={120} height={12} />
              <Skeleton width={240} height={24} />
            </div>
            <Skeleton width={100} height={14} />
          </div>
          <ProductGridSkeleton count={4} className="grid grid-cols-2 md:grid-cols-4 gap-4" />
        </div>
      </div>
    </div>
  );
}

export function CartPageSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] py-8">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#DADADA] pb-4 mb-6 gap-3">
          <div className="space-y-1.5">
            <Skeleton width={200} height={26} />
            <Skeleton width={240} height={14} />
          </div>
          <Skeleton width={210} height={34} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="flex gap-4 rounded-md border border-[#DADADA] bg-white p-4"
              >
                <Skeleton width={96} height={120} borderRadius={4} />
                <div className="flex-1 space-y-2">
                  <Skeleton width="40%" height={12} />
                  <Skeleton width="75%" height={18} />
                  <Skeleton width="50%" height={14} />
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton width={90} height={28} />
                    <Skeleton width={70} height={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-md border border-[#DADADA] bg-white p-5 space-y-3">
              <Skeleton width={140} height={18} />
              <Skeleton width="100%" height={36} />
              <div className="space-y-2 pt-2 border-t border-[#F0F0F0]">
                <Skeleton width="100%" height={14} count={4} />
              </div>
              <Skeleton width="100%" height={42} borderRadius={3} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutPageSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] py-8">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="mb-6 space-y-1.5">
          <Skeleton width={180} height={26} />
          <Skeleton width={260} height={14} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-md border border-[#DADADA] bg-white p-5 space-y-4">
              <Skeleton width={180} height={20} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} height={38} />
                ))}
              </div>
            </div>
            <div className="rounded-md border border-[#DADADA] bg-white p-5 space-y-3">
              <Skeleton width={160} height={20} />
              <Skeleton height={48} count={3} />
            </div>
          </div>
          <div className="rounded-md border border-[#DADADA] bg-white p-5 h-fit space-y-3">
            <Skeleton width={150} height={20} />
            <Skeleton height={16} count={5} />
            <Skeleton height={44} borderRadius={3} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function WishlistPageSkeleton() {
  return (
    <div className="w-full bg-white py-8">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="flex items-center justify-between border-b border-[#DADADA] pb-4 mb-6">
          <div className="space-y-1.5">
            <Skeleton width={190} height={26} />
            <Skeleton width={240} height={14} />
          </div>
          <Skeleton width={120} height={16} />
        </div>
        <ProductGridSkeleton count={4} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" />
      </div>
    </div>
  );
}

export function OrderSuccessSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] py-12">
      <div className="mx-auto max-w-[720px] px-4">
        <div className="rounded-md border border-[#DADADA] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <Skeleton circle width={56} height={56} />
            <Skeleton width={240} height={26} />
            <Skeleton width={320} height={14} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[#F0F0F0] py-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <Skeleton width="60%" height={12} />
                <Skeleton width="85%" height={16} />
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <Skeleton width={140} height={18} />
            <Skeleton height={64} count={2} />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Skeleton width={180} height={40} borderRadius={3} />
            <Skeleton width={180} height={40} borderRadius={3} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TrackOrderResultSkeleton() {
  return (
    <div className="rounded-md border border-[#DADADA] bg-white p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#F5F5F5] pb-4 gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton width={110} height={18} />
            <Skeleton width={76} height={20} />
          </div>
          <Skeleton width={250} height={14} />
        </div>
        <div className="space-y-1 sm:text-right">
          <Skeleton width={110} height={12} />
          <Skeleton width={170} height={18} />
        </div>
      </div>

      <div className="space-y-6 max-w-2xl mx-auto py-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="flex gap-4 items-start">
            <Skeleton circle width={32} height={32} />
            <div className="flex-1 space-y-1.5">
              <Skeleton width="45%" height={14} />
              <Skeleton width="75%" height={12} />
              <Skeleton width={90} height={10} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrackOrderPageSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] py-10">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
          <Skeleton width={140} height={20} className="mx-auto" />
          <Skeleton width={280} height={30} className="mx-auto" />
          <Skeleton width="90%" height={14} className="mx-auto" />
        </div>
        <div className="mx-auto max-w-md rounded-md border border-[#DADADA] bg-white p-5 mb-8 space-y-3">
          <Skeleton height={38} count={2} />
          <Skeleton height={40} borderRadius={3} />
        </div>
        <TrackOrderResultSkeleton />
      </div>
    </div>
  );
}

export function ContentPageSkeleton() {
  return (
    <div className="w-full bg-white py-10">
      <div className="mx-auto max-w-[1012px] px-4 space-y-6">
        <div className="border-b border-[#DADADA] pb-5 space-y-2">
          <Skeleton width={120} height={14} />
          <Skeleton width="55%" height={32} />
          <Skeleton width="75%" height={16} />
        </div>
        <div className="space-y-4">
          <Skeleton width="35%" height={20} />
          <Skeleton count={4} height={14} />
          <Skeleton width="40%" height={20} className="mt-4" />
          <Skeleton count={3} height={14} />
        </div>
      </div>
    </div>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div className="p-2 space-y-2">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3 p-1.5">
          <Skeleton width={40} height={48} borderRadius={4} />
          <div className="flex-1 space-y-1">
            <Skeleton width="70%" height={13} />
            <Skeleton width="35%" height={11} />
          </div>
        </div>
      ))}
    </div>
  );
}

