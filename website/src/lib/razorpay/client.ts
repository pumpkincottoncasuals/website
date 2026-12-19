import crypto from 'node:crypto';
import Razorpay from 'razorpay';

/**
 * Returns the configured Razorpay Key ID (rzp_test_... or rzp_live_...).
 */
export function getRazorpayKeyId(): string {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  if (!keyId) {
    throw new Error('RAZORPAY_KEY_ID is not configured.');
  }
  return keyId;
}

/**
 * Creates a server-side Razorpay SDK instance using environment credentials.
 */
export function getRazorpayClient(): Razorpay {
  const keyId = getRazorpayKeyId();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    throw new Error('RAZORPAY_KEY_SECRET is not configured.');
  }
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function safeCompareHex(expectedHex: string, actualHex: string): boolean {
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = Buffer.from(actualHex, 'hex');
  if (expected.length === 0 || expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

/**
 * Verifies the HMAC-SHA256 payment signature returned by Razorpay Checkout.
 */
export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret || !params.orderId || !params.paymentId || !params.signature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');

  return safeCompareHex(expected, params.signature.trim());
}

/**
 * Verifies the x-razorpay-signature header on incoming Razorpay webhooks.
 */
export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string | null;
}): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !params.signature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(params.rawBody)
    .digest('hex');

  return safeCompareHex(expected, params.signature.trim());
}
