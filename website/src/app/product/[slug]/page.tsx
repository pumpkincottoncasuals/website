import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { fetchProductBySkuOrSlug } from '@/lib/products';
import { ProductDetailClient } from '@/components/product/product-detail-client';

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await fetchProductBySkuOrSlug(decodeURIComponent(slug));

  if (!result) {
    notFound();
  }

  return <ProductDetailClient product={result.product} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1012px] px-4 py-16 text-center text-sm text-[#757575]">
          Loading product details...
        </div>
      }
    >
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
