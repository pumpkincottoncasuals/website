import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

const ORDER_STATUSES = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;
const PAYMENT_STATUSES = ['cod_pending', 'paid', 'failed', 'refunded'] as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
  }

  let body: { order_status?: string; payment_status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const updates: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if (body.order_status !== undefined) {
    if (!(ORDER_STATUSES as readonly string[]).includes(body.order_status)) {
      return NextResponse.json({ error: 'Invalid order_status.' }, { status: 400 });
    }
    updates.order_status = body.order_status;
  }

  if (body.payment_status !== undefined) {
    if (!(PAYMENT_STATUSES as readonly string[]).includes(body.payment_status)) {
      return NextResponse.json({ error: 'Invalid payment_status.' }, { status: 400 });
    }
    updates.payment_status = body.payment_status;
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ order: data });
}

