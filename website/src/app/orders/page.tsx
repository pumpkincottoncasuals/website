'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useStore } from '@/context/store-context';
import { Package, ArrowRight, ShoppingBag } from 'lucide-react';

interface OrderItemRecord {
  sku: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  image?: string;
}

interface OrderRecord {
  id: string;
  order_number: string;
  created_at: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  total: number;
  items: OrderItemRecord[];
  customer: {
    fullName?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
}

export default function OrdersPage() {
  const { user, isAuthLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      setIsLoading(false);
      return;
    }

    const supabase = createClient();
    supabase
      .from('orders')
      .select(
        'id, order_number, created_at, payment_method, payment_status, order_status, total, items, customer'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setOrders(data as OrderRecord[]);
        }
        setIsLoading(false);
      });
  }, [user, isAuthLoading]);

  if (isAuthLoading || isLoading) {
    return (
      <div className="mx-auto max-w-[1012px] px-4 py-12 text-center text-xs text-[#757575]">
        Loading your order history...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-[500px] flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F8E9] text-[#208833]">
          <Package className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-[#212121]">Sign in to view Order History</h1>
        <p className="mt-2 text-xs text-[#757575]">
          Or track a guest order directly using your Order ID.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=/orders"
            className="rounded-xs bg-[#6FC341] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#5bb32f]"
          >
            Sign In
          </Link>
          <Link
            href="/track-order"
            className="rounded-xs border border-[#DADADA] bg-white px-5 py-2.5 text-xs font-bold uppercase text-[#363636] hover:bg-[#F5F5F5]"
          >
            Track Guest Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAFAFA] py-8">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#212121]">Order History</h1>
            <p className="text-xs text-[#757575]">
              All orders placed while signed in to {user.email}
            </p>
          </div>
          <Link
            href="/shop"
            className="flex items-center gap-1.5 rounded-xs bg-[#6FC341] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#5bb32f]"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-md border border-[#DADADA] bg-white p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#BDBDBD] mb-3" />
            <h2 className="text-base font-bold text-[#212121]">No orders yet</h2>
            <p className="mt-1 text-xs text-[#757575]">
              Once you place an order while signed in, it will appear here.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-block rounded-xs bg-[#6FC341] px-5 py-2 text-xs font-bold uppercase text-white hover:bg-[#5bb32f]"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-md border border-[#DADADA] bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8F8F8] px-4 py-3 border-b border-[#E0E0E0] text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <span className="text-[#757575] block text-[10px] uppercase">Order ID</span>
                      <strong className="font-mono text-[#212121]">{order.order_number}</strong>
                    </div>
                    <div>
                      <span className="text-[#757575] block text-[10px] uppercase">Placed On</span>
                      <span className="text-[#212121] font-medium">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#757575] block text-[10px] uppercase">Total</span>
                      <strong className="text-[#212121]">₹{order.total}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-xs px-2 py-0.5 text-[10px] font-bold uppercase ${
                        order.payment_status === 'paid'
                          ? 'bg-[#E8F5E9] text-[#2E7D32]'
                          : order.payment_status === 'failed'
                            ? 'bg-[#FFEBEE] text-[#C62828]'
                            : 'bg-[#FFF3E0] text-[#E65100]'
                      }`}
                    >
                      {order.payment_status === 'paid'
                        ? 'Paid'
                        : order.payment_status === 'failed'
                          ? 'Payment Failed'
                          : 'COD Pending'}
                    </span>
                    <span className="rounded-xs bg-[#E3F2FD] px-2 py-0.5 text-[10px] font-bold uppercase text-[#1565C0]">
                      {order.order_status}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  {(order.items ?? []).map((item, idx) => (
                    <div
                      key={`${order.id}-${item.sku}-${idx}`}
                      className="flex items-center gap-3 text-xs"
                    >
                      {item.image && (
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xs border border-[#E0E0E0] bg-[#F8F8F8]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-contain"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#212121] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#757575]">
                          {item.color} • Size {item.size} • Qty {item.quantity}
                        </p>
                        {item.sku && (
                          <p className="text-[10px] font-mono text-[#757575]">
                            SKU: {item.sku.toUpperCase()}
                          </p>
                        )}
                      </div>
                      <div className="font-bold text-[#212121]">
                        ₹{item.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

