import { NextRequest, NextResponse } from 'next/server';
import { fetchProductBySkuOrSlug } from '@/lib/products';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const result = await fetchProductBySkuOrSlug(decodeURIComponent(sku));

  if (!result) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  return NextResponse.json(result);
}

