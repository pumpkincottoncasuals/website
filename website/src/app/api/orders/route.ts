import { NextRequest, NextResponse } from 'next/server';
import {
  createOrderAndDeductStock,
  OrderRequestBody,
  validateOrderBody,
} from '@/lib/orders/create-order';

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

  const result = await createOrderAndDeductStock(validation.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ order: result.data }, { status: 201 });
}
