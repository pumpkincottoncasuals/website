import React, { Suspense } from 'react';
import { fetchActiveProducts } from '@/lib/products';
import { HomeClient } from '@/components/home/home-client';

async function HomeContent() {
  const products = await fetchActiveProducts();
  return <HomeClient products={products} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-16 text-center text-sm text-[#757575]">
          Loading Pumkin Cotton Casuals...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
