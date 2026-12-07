import { NextRequest, NextResponse } from 'next/server';
import { fetchActiveProducts } from '@/lib/products';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get('category') || undefined;
  const color = searchParams.get('color') || undefined;
  const size = searchParams.get('size') || undefined;
  const q = searchParams.get('q') || undefined;

  const products = await fetchActiveProducts({ category, color, size, q });
  return NextResponse.json({ products });
}

