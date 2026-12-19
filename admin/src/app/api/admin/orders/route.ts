import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

const ORDER_STATUSES = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;
const PAYMENT_STATUSES = ['cod_pending', 'paid', 'failed', 'refunded'] as const;

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const q = (searchParams.get('q') || '').trim();
  const orderStatus = (searchParams.get('order_status') || '').trim().toLowerCase();
  const paymentStatus = (searchParams.get('payment_status') || '').trim().toLowerCase();

  const supabase = createAdminClient();
  let query = supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (q) {
    const safeQ = q.replace(/[%_]/g, '\\$&');
    query = query.ilike('order_number', `%${safeQ}%`);
  }

  if ((ORDER_STATUSES as readonly string[]).includes(orderStatus)) {
    query = query.eq('order_status', orderStatus);
  }

  if ((PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) {
    query = query.eq('payment_status', paymentStatus);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await query.range(from, to);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const total = count ?? 0;
  return NextResponse.json({
    orders: data ?? [],
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

