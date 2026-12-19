import { NextRequest, NextResponse } from 'next/server';
import {
  checkOrderStock,
  OrderRequestBody,
  validateOrderBody,
} from '@/lib/orders/create-order';
import { getRazorpayClient, getRazorpayKeyId } from '@/lib/razorpay/client';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in to place an order.' },
      { status: 401 }
    );
  }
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

  const body = validation.data;
  if (!Number.isFinite(body.total) || body.total <= 0) {
    return NextResponse.json(
      { error: 'Order total must be greater than zero for online payment.' },
      { status: 400 }
    );
  }

  const stockCheck = await checkOrderStock(body.items);
  if (!stockCheck.ok) {
    return NextResponse.json({ error: stockCheck.error }, { status: stockCheck.status });
  }

  try {
    const razorpay = getRazorpayClient();
    const amountInPaise = Math.round(body.total * 100);
    const receipt = `pum_${Date.now()}`;

    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        customerName: body.customer.fullName,
        customerMobile: body.customer.mobile,
        paymentMethod: body.paymentMethod,
      },
    });

    return NextResponse.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: getRazorpayKeyId(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create Razorpay order.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

