import { NextRequest, NextResponse } from 'next/server';
import {
  createOrderAndDeductStock,
  OrderRequestBody,
  validateOrderBody,
} from '@/lib/orders/create-order';
import { getRazorpayClient, verifyRazorpayPaymentSignature } from '@/lib/razorpay/client';
import { createClient } from '@/lib/supabase/server';

interface VerifyRequestBody {
  orderPayload: Partial<OrderRequestBody>;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function POST(request: NextRequest) {
  let body: VerifyRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { orderPayload, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  const isValidSignature = verifyRazorpayPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValidSignature) {
    return NextResponse.json(
      { error: 'Payment signature verification failed.' },
      { status: 400 }
    );
  }

  const validation = validateOrderBody(orderPayload);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: validation.status });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in to place an order.' },
      { status: 401 }
    );
  }

  const razorpay = getRazorpayClient();
  const rzpOrder = await razorpay.orders.fetch(razorpay_order_id);
  const paidAmountPaise = Number(rzpOrder.amount);

  const result = await createOrderAndDeductStock(
    validation.data,
    {
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paidAmountPaise,
    },
    user.id
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ order: result.data }, { status: 201 });
}

