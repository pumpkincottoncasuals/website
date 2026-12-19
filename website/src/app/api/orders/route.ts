import { NextRequest, NextResponse } from 'next/server';
import {
  createOrderAndDeductStock,
  OrderRequestBody,
  validateOrderBody,
} from '@/lib/orders/create-order';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  let rawBody: Partial<OrderRequestBody>;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const validation = validateOrderBody(rawBody);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: validation.status });
  }

  if (validation.data.paymentMethod !== 'cod') {
    return NextResponse.json(
      { error: 'Online payments must be verified via /api/razorpay/verify.' },
      { status: 400 }
    );
  }

  let userId: string | null = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  const result = await createOrderAndDeductStock(validation.data, undefined, userId);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ order: result.data }, { status: 201 });
}
