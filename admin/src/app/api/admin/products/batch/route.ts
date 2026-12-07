import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { batchProductPayloadSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = batchProductPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const rows = input.variants.map((v) => ({
    sku: v.sku,
    product_group_id: input.product_group_id,
    title: input.title,
    description: input.description,
    categories: input.categories,
    color: v.color,
    size: v.size,
    mrp: input.mrp,
    selling_price: v.selling_price ?? input.selling_price,
    stock_quantity: v.stock_quantity,
    images: v.images && v.images.length > 0 ? v.images : input.images,
    status: input.status,
  }));

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('products')
    .insert(rows)
    .select('*');

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'One or more variant SKUs already exist in inventory.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    { products: data ?? [], count: data?.length ?? 0 },
    { status: 201 }
  );
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = batchProductPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const supabase = createAdminClient();

  const { data: existingRows, error: fetchError } = await supabase
    .from('products')
    .select('id, sku')
    .eq('product_group_id', input.product_group_id);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const existingIds = new Set((existingRows ?? []).map((r) => r.id));
  const keptIds = new Set<string>();
  const savedProducts = [];

  for (const v of input.variants) {
    const rowPayload = {
      sku: v.sku,
      product_group_id: input.product_group_id,
      title: input.title,
      description: input.description,
      categories: input.categories,
      color: v.color,
      size: v.size,
      mrp: input.mrp,
      selling_price: v.selling_price ?? input.selling_price,
      stock_quantity: v.stock_quantity,
      images: v.images && v.images.length > 0 ? v.images : input.images,
      status: input.status,
    };

    if (v.id && existingIds.has(v.id)) {
      keptIds.add(v.id);
      const { data: updated, error: updateErr } = await supabase
        .from('products')
        .update(rowPayload)
        .eq('id', v.id)
        .select('*')
        .single();

      if (updateErr) {
        if (updateErr.code === '23505') {
          return NextResponse.json(
            { error: `SKU "${v.sku}" is already used by another product.` },
            { status: 409 }
          );
        }
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }
      if (updated) savedProducts.push(updated);
    } else {
      const { data: inserted, error: insertErr } = await supabase
        .from('products')
        .insert(rowPayload)
        .select('*')
        .single();

      if (insertErr) {
        if (insertErr.code === '23505') {
          return NextResponse.json(
            { error: `SKU "${v.sku}" already exists.` },
            { status: 409 }
          );
        }
        return NextResponse.json({ error: insertErr.message }, { status: 500 });
      }
      if (inserted) {
        keptIds.add(inserted.id);
        savedProducts.push(inserted);
      }
    }
  }

  const removedIds = (existingRows ?? [])
    .map((r) => r.id)
    .filter((id) => !keptIds.has(id));

  if (removedIds.length > 0) {
    await supabase.from('products').delete().in('id', removedIds);
  }

  return NextResponse.json({
    products: savedProducts,
    count: savedProducts.length,
  });
}
