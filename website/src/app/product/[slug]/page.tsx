import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { fetchProductBySkuOrSlug } from '@/lib/products';
import { ProductDetailClient } from '@/components/product/product-detail-client';
import { ProductDetailSkeleton } from '@/components/common/skeletons';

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
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
