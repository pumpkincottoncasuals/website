import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

interface OrderItemInput {
  sku: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  originalPrice: number;
  image?: string;
}

interface OrderRequestBody {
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

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: NextRequest) {
  let body: OrderRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: 'Order must contain at least one item' },
      { status: 400 }
    );
  }

  for (const item of body.items) {
    if (!item.sku || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return NextResponse.json(
        { error: `Invalid quantity or SKU for "${item.name || 'item'}"` },
        { status: 400 }
      );
    }
  }

  const supabase = getServiceSupabase();
  const deducted: { sku: string; quantity: number; previousStock: number }[] = [];

  if (supabase) {
    const skus = Array.from(
      new Set(body.items.map((i) => i.sku.trim().toLowerCase()))
    );

    const { data: dbRows, error: fetchError } = await supabase
      .from('products')
      .select('id, sku, title, color, size, stock_quantity, status')
      .in('sku', skus);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const rowBySku = new Map(
      (dbRows ?? []).map((r) => [r.sku.toLowerCase(), r])
    );

    // Pre-check stock for every DB variant SKU
    for (const item of body.items) {
      const normalizedSku = item.sku.trim().toLowerCase();
      const row = rowBySku.get(normalizedSku);
      if (!row) continue;

      if (row.status !== 'active') {
        return NextResponse.json(
          {
            error: `"${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}) is no longer available.`,
          },
          { status: 409 }
        );
      }

      if (row.stock_quantity === 0) {
        return NextResponse.json(
          {
            error: `"${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}) is Out of Stock.`,
          },
          { status: 409 }
        );
      }

      if (row.stock_quantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${row.stock_quantity} left for "${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}).`,
          },
          { status: 409 }
        );
      }
    }

    // Deduct stock from each exact Color + Size variant SKU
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
        // Roll back any prior deductions in this order
        for (const prev of deducted) {
          await supabase
            .from('products')
            .update({ stock_quantity: prev.previousStock })
            .eq('sku', prev.sku);
        }
        return NextResponse.json(
          {
            error: `Insufficient stock for "${item.name}" (${item.color} / ${item.size}, SKU: ${normalizedSku}).`,
          },
          { status: 409 }
        );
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
  const order = {
    orderId,
    createdAt: new Date().toISOString(),
    customer: body.customer,
    items: body.items.map((item) => ({
      ...item,
      sku: item.sku.trim().toUpperCase(),
    })),
    deliverySpeed: body.deliverySpeed,
    paymentMethod: body.paymentMethod,
    couponCode: body.couponCode || null,
    subtotal: body.subtotal,
    discount: body.discount,
    deliveryFee: body.deliveryFee,
    total: body.total,
  };

  return NextResponse.json({ order }, { status: 201 });
}
