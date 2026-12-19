import { NextRequest, NextResponse } from 'next/server';
import {
  OrderRequestBody,
  prepareOrderForPayment,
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
  const prepared = await prepareOrderForPayment(body);
  if (!prepared.ok) {
    return NextResponse.json({ error: prepared.error }, { status: prepared.status });
  }

  const serverTotal = prepared.data.total;
  if (!Number.isFinite(serverTotal) || serverTotal <= 0) {
    return NextResponse.json(
      { error: 'Order total must be greater than zero for online payment.' },
      { status: 400 }
    );
  }

  try {
    const razorpay = getRazorpayClient();
    const amountInPaise = Math.round(serverTotal * 100);
    const receipt = `pum_${Date.now()}`;

    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        userId: user.id,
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
    console.error('[Razorpay create-order] Error:', error);
    let message = 'Failed to create Razorpay order.';
    if (error instanceof Error) {
      message = error.message;
    } else if (
      typeof error === 'object' &&
      error !== null &&
      'error' in error &&
      typeof (error as { error?: { description?: string } }).error?.description === 'string'
    ) {
      message = (error as { error: { description: string } }).error.description;
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
