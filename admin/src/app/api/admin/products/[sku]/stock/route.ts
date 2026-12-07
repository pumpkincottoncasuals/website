import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizeSku, stockPatchSchema } from '@/lib/validation';

export async function PATCH(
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

  const parsed = stockPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('products')
    .update({ stock_quantity: parsed.data.stock_quantity })
    .eq('sku', targetSku)
    .select('*')
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: data });
}

