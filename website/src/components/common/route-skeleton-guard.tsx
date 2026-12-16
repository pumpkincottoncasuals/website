'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  HomePageSkeleton,
  ShopPageSkeleton,
  BoutiquePageSkeleton,
  ProductDetailSkeleton,
  CartPageSkeleton,
  CheckoutPageSkeleton,
  WishlistPageSkeleton,
  OrderSuccessSkeleton,
  TrackOrderPageSkeleton,
  ContentPageSkeleton,
} from '@/components/common/skeletons';

const MIN_ROUTE_SKELETON_MS = 450;

function getSkeletonForPath(pathname: string) {
  if (pathname === '/') return <HomePageSkeleton />;
  if (pathname.startsWith('/shop')) return <ShopPageSkeleton />;
  if (pathname.startsWith('/boutique')) return <BoutiquePageSkeleton />;
  if (pathname.startsWith('/product')) return <ProductDetailSkeleton />;
  if (pathname.startsWith('/cart')) return <CartPageSkeleton />;
  if (pathname.startsWith('/checkout')) return <CheckoutPageSkeleton />;
  if (pathname.startsWith('/wishlist')) return <WishlistPageSkeleton />;
  if (pathname.startsWith('/order-success')) return <OrderSuccessSkeleton />;
  if (pathname.startsWith('/track-order')) return <TrackOrderPageSkeleton />;
  return <ContentPageSkeleton />;
}

function RouteSkeletonGuardInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [isTransitioning, setIsTransitioning] = useState(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsTransitioning(true);
  }

  useEffect(() => {
    if (!isTransitioning) return;

    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, MIN_ROUTE_SKELETON_MS);

    return () => clearTimeout(timer);
  }, [isTransitioning, pathname]);

  if (isTransitioning) {
    return <>{getSkeletonForPath(pathname)}</>;
  }

  return <>{children}</>;
}

export function RouteSkeletonGuard({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <RouteSkeletonGuardInner>{children}</RouteSkeletonGuardInner>
    </Suspense>
  );
}
