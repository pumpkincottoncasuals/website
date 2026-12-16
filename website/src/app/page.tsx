import React, { Suspense } from 'react';
import { fetchActiveProducts } from '@/lib/products';
import { HomeClient } from '@/components/home/home-client';
import { HomePageSkeleton } from '@/components/common/skeletons';

async function HomeContent() {
  const products = await fetchActiveProducts();
  return <HomeClient products={products} />;
}

export default function Home() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
