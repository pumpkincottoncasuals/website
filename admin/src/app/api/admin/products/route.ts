import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  extractProductGroupId,
  productPayloadSchema,
} from '@/lib/validation';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '@/types/product';

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const q = (searchParams.get('q') || '').trim();
  const category = (searchParams.get('category') || '').trim().toLowerCase();
  const status = (searchParams.get('status') || '').trim().toLowerCase();
  const groupId = (searchParams.get('group_id') || '').trim().toLowerCase();
  const outOfStock = searchParams.get('out_of_stock') === 'true';

  const supabase = createAdminClient();
  let query = supabase
    .from('products')
    .select('*', { count: 'exact' })
    .order('updated_at', { ascending: false });

  if (groupId) {
    query = query.eq('product_group_id', groupId);
  }

  if (q) {
    const safeQ = q.replace(/[%_]/g, '\\$&');
    query = query.or(`sku.ilike.%${safeQ}%,title.ilike.%${safeQ}%`);
  }

  if (
    category &&
    (PRODUCT_CATEGORIES as readonly string[]).includes(category)
  ) {
    query = query.contains('categories', [category]);
  }

  if (status && (PRODUCT_STATUSES as readonly string[]).includes(status)) {
    query = query.eq('status', status);
  }

  if (outOfStock) {
    query = query.eq('stock_quantity', 0);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const total = count ?? 0;
  return NextResponse.json({
    products: data ?? [],
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = productPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const product_group_id = extractProductGroupId(input.sku);
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('products')
    .insert({
      ...input,
      product_group_id,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: `A product with SKU "${input.sku}" already exists.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}

