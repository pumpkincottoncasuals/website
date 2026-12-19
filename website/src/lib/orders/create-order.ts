import { createClient } from '@supabase/supabase-js';

export interface OrderItemInput {
  sku: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  originalPrice: number;
  image?: string;
}

export interface OrderRequestBody {
  customer: {
    fullName: string;
    mobile: string;
    pincode: string;
    houseNo: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    addressType: string;
  };
  items: OrderItemInput[];
  deliverySpeed: 'standard' | 'express';
  paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking';
  couponCode?: string | null;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
}

export interface RazorpayPaymentMetadata {
  razorpayOrderId: string;
  razorpayPaymentId: string;
}

interface ProductStockRow {
  id: string;
  sku: string;
  title: string;
  color: string;
  size: string;
  stock_quantity: number;
  status: string;
}

type OrderServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function validateOrderBody(
  body: Partial<OrderRequestBody> | null | undefined
): OrderServiceResult<OrderRequestBody> {
  if (!body || !body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return { ok: false, status: 400, error: 'Order must contain at least one item' };
  }

  for (const item of body.items) {
    if (!item.sku || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return {
        ok: false,
        status: 400,
        error: `Invalid quantity or SKU for "${item.name || 'item'}"`,
      };
    }
  }

  return { ok: true, data: body as OrderRequestBody };
}

async function fetchAndValidateStock(
  supabase: NonNullable<ReturnType<typeof getServiceSupabase>>,
  items: OrderItemInput[]
): Promise<OrderServiceResult<Map<string, ProductStockRow>>> {
  const skus = Array.from(new Set(items.map((i) => i.sku.trim().toLowerCase())));

  const { data: dbRows, error: fetchError } = await supabase
    .from('products')
    .select('id, sku, title, color, size, stock_quantity, status')
    .in('sku', skus);

  if (fetchError) {
    return { ok: false, status: 500, error: fetchError.message };
  }

  const rowBySku = new Map<string, ProductStockRow>(
    (dbRows ?? []).map((r) => [r.sku.toLowerCase(), r as ProductStockRow])
  );

  for (const item of items) {
    const normalizedSku = item.sku.trim().toLowerCase();
    const row = rowBySku.get(normalizedSku);
    if (!row) continue;

    if (row.status !== 'active') {
      return {
        ok: false,
        status: 409,
        error: `"${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}) is no longer available.`,
      };
    }

    if (row.stock_quantity === 0) {
      return {
        ok: false,
        status: 409,
        error: `"${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}) is Out of Stock.`,
      };
    }

    if (row.stock_quantity < item.quantity) {
      return {
        ok: false,
        status: 409,
        error: `Only ${row.stock_quantity} left for "${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}).`,
      };
    }
  }

  return { ok: true, data: rowBySku };
}

/**
 * Pre-checks stock availability without deducting inventory (used before opening Razorpay).
 */
export async function checkOrderStock(
  items: OrderItemInput[]
): Promise<OrderServiceResult<true>> {
  const supabase = getServiceSupabase();
  if (!supabase) return { ok: true, data: true };

  const stockCheck = await fetchAndValidateStock(supabase, items);
  if (!stockCheck.ok) return stockCheck;
  return { ok: true, data: true };
}

/**
 * Validates stock, atomically deducts inventory per SKU, and builds the order receipt.
 */
export async function createOrderAndDeductStock(
  body: OrderRequestBody,
  razorpayPayment?: RazorpayPaymentMetadata,
  userId?: string | null
) {
  const supabase = getServiceSupabase();
  const deducted: { sku: string; quantity: number; previousStock: number }[] = [];

  if (supabase) {
    const stockCheck = await fetchAndValidateStock(supabase, body.items);
    if (!stockCheck.ok) return stockCheck;

    const rowBySku = stockCheck.data;

    for (const item of body.items) {
      const normalizedSku = item.sku.trim().toLowerCase();
      const row = rowBySku.get(normalizedSku);
      if (!row) continue;

      const nextQty = row.stock_quantity - item.quantity;
      const { data: updated, error: updateErr } = await supabase
        .from('products')
        .update({ stock_quantity: nextQty })
        .eq('sku', normalizedSku)
        .gte('stock_quantity', item.quantity)
        .select('sku, stock_quantity')
        .maybeSingle();

      if (updateErr || !updated) {
        for (const prev of deducted) {
          await supabase
            .from('products')
            .update({ stock_quantity: prev.previousStock })
            .eq('sku', prev.sku);
        }
        return {
          ok: false as const,
          status: 409,
          error: `Insufficient stock for "${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}).`,
        };
      }

      deducted.push({
        sku: normalizedSku,
        quantity: item.quantity,
        previousStock: row.stock_quantity,
      });
      row.stock_quantity = nextQty;
    }
  }

  const orderId = `PUM-${Math.floor(100000 + Math.random() * 900000)}`;
  const normalizedItems = body.items.map((item) => ({
    ...item,
    sku: item.sku.trim().toUpperCase(),
  }));

  const order = {
    orderId,
    createdAt: new Date().toISOString(),
    customer: body.customer,
    items: normalizedItems,
    deliverySpeed: body.deliverySpeed,
    paymentMethod: body.paymentMethod,
    paymentStatus: razorpayPayment ? 'paid' : 'cod_pending',
    orderStatus: 'confirmed',
    razorpayOrderId: razorpayPayment?.razorpayOrderId ?? null,
    razorpayPaymentId: razorpayPayment?.razorpayPaymentId ?? null,
    couponCode: body.couponCode || null,
    subtotal: body.subtotal,
    discount: body.discount,
    deliveryFee: body.deliveryFee,
    total: body.total,
  };

  if (supabase) {
    const { error: insertError } = await supabase.from('orders').insert({
      order_number: orderId,
      user_id: userId ?? null,
      customer: body.customer,
      items: normalizedItems,
      delivery_speed: body.deliverySpeed,
      payment_method: body.paymentMethod,
      payment_status: order.paymentStatus,
      order_status: order.orderStatus,
      razorpay_order_id: order.razorpayOrderId,
      razorpay_payment_id: order.razorpayPaymentId,
      coupon_code: order.couponCode,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery_fee: order.deliveryFee,
      total: order.total,
    });

    if (insertError) {
      console.error('[Orders] Failed to persist order to Supabase:', insertError.message);
    }
  }

  return { ok: true as const, data: order };
}

