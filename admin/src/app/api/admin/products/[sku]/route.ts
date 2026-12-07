import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  extractProductGroupId,
  normalizeSku,
  productPayloadSchema,
} from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  const { sku: rawSku } = await context.params;
  const targetSku = normalizeSku(decodeURIComponent(rawSku));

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
    .update({
      ...input,
      product_group_id,
    })
    .eq('sku', targetSku)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: `A product with SKU "${input.sku}" already exists.` },
        { status: 409 }
      );
    }
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  const { sku: rawSku } = await context.params;
  const targetSku = normalizeSku(decodeURIComponent(rawSku));

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('products')
    .update({ status: 'archived' })
    .eq('sku', targetSku)
    .select('*')
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: data, archived: true });
}

