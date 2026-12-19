import { NextRequest, NextResponse } from 'next/server';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay/client';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
        method?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        receipt?: string;
        status?: string;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature');

  const isValid = verifyRazorpayWebhookSignature({ rawBody, signature });
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  let eventPayload: RazorpayWebhookPayload;
  try {
    eventPayload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid webhook JSON' }, { status: 400 });
  }

  const event = eventPayload.event;
  const paymentEntity = eventPayload.payload?.payment?.entity;
  const orderEntity = eventPayload.payload?.order?.entity;

  switch (event) {
    case 'payment.captured':
    case 'order.paid':
      console.info('[Razorpay Webhook] Payment confirmed', {
        event,
        paymentId: paymentEntity?.id,
        orderId: paymentEntity?.order_id ?? orderEntity?.id,
        amount: paymentEntity?.amount,
      });
      break;
    case 'payment.failed':
      console.warn('[Razorpay Webhook] Payment failed', {
        paymentId: paymentEntity?.id,
        orderId: paymentEntity?.order_id,
      });
      break;
    default:
      console.info('[Razorpay Webhook] Unhandled event', { event });
      break;
  }

  return NextResponse.json({ received: true });
}

