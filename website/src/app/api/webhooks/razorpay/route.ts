import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay/client';

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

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
  const rzpOrderId = paymentEntity?.order_id ?? orderEntity?.id;
  const supabase = getServiceSupabase();

  switch (event) {
    case 'payment.captured':
    case 'order.paid':
      if (supabase && rzpOrderId) {
        await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            razorpay_payment_id: paymentEntity?.id ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq('razorpay_order_id', rzpOrderId);
      }
      console.info('[Razorpay Webhook] Payment confirmed', {
        event,
        paymentId: paymentEntity?.id,
        orderId: rzpOrderId,
        amount: paymentEntity?.amount,
      });
      break;
    case 'payment.failed':
      if (supabase && rzpOrderId) {
        await supabase
          .from('orders')
          .update({
            payment_status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('razorpay_order_id', rzpOrderId);
      }
      console.warn('[Razorpay Webhook] Payment failed', {
        paymentId: paymentEntity?.id,
        orderId: rzpOrderId,
      });
      break;
    default:
      console.info('[Razorpay Webhook] Unhandled event', { event });
      break;
  }

  return NextResponse.json({ received: true });
}

