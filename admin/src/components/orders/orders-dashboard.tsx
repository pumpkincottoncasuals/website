'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Search,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Package,
} from 'lucide-react';

interface AdminOrderItem {
  sku: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  image?: string;
}

interface AdminOrderRecord {
  id: string;
  order_number: string;
  created_at: string;
  delivery_speed: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  coupon_code: string | null;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  items: AdminOrderItem[];
  customer: {
    fullName?: string;
    mobile?: string;
    houseNo?: string;
    street?: string;
    landmark?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
}

const ORDER_STATUSES = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;
const PAYMENT_STATUSES = ['cod_pending', 'paid', 'failed', 'refunded'] as const;

interface OrdersDashboardProps {
  userEmail: string;
}

export function OrdersDashboard({ userEmail }: OrdersDashboardProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState('');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('');
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '15');
        if (debouncedSearch) params.set('q', debouncedSearch);
        if (selectedOrderStatus) params.set('order_status', selectedOrderStatus);
        if (selectedPaymentStatus) params.set('payment_status', selectedPaymentStatus);

        const res = await fetch(`/api/admin/orders?${params.toString()}`);
        const data = await res.json();

        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || 'Failed to load orders');
          return;
        }

        setOrders(data.orders ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
      } catch {
        if (!cancelled) setError('Unable to reach orders API.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, selectedOrderStatus, selectedPaymentStatus]);

  const handleUpdateStatus = async (
    orderId: string,
    patch: { order_status?: string; payment_status?: string }
  ) => {
    setUpdatingIds((prev) => ({ ...prev, [orderId]: true }));
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || 'Failed to update order');
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (data.order as AdminOrderRecord) : o))
      );
      setToast(`Updated ${data.order.order_number}`);
    } catch {
      setToast('Network error while updating order');
    } finally {
      setUpdatingIds((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="PUMPKIN Logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 shrink-0 rounded-lg object-contain"
              />
              <div>
                <h1 className="text-base font-bold text-slate-900">PUMPKIN</h1>
                <p className="text-xs text-slate-500">
                  Shri Bhagwati Textiles • Admin Panel
                </p>
              </div>
            </div>

            <nav className="hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <Link
                href="/admin/inventory"
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Inventory
              </Link>
              <Link
                href="/admin/orders"
                className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-2xs"
              >
                Orders
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">
              {userEmail}
            </span>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Orders Management
            </h2>
            <p className="text-sm text-slate-500">
              {total} {total === 1 ? 'order' : 'orders'} recorded • Update fulfillment &amp; payment status
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Order ID (e.g. PUM-123456)..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#6FC341] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedOrderStatus}
              onChange={(e) => {
                setSelectedOrderStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#6FC341] focus:outline-none"
            >
              <option value="">All Order Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              value={selectedPaymentStatus}
              onChange={(e) => {
                setSelectedPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#6FC341] focus:outline-none"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#6FC341]" />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No orders found</p>
            <p className="mt-1 text-xs text-slate-500">
              Orders placed on the storefront will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isBusy = Boolean(updatingIds[order.id]);
              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-5 text-xs">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-500">
                          Order ID
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {order.order_number}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-500">
                          Date
                        </span>
                        <span className="font-medium text-slate-700">
                          {new Date(order.created_at).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-500">
                          Total ({order.payment_method.toUpperCase()})
                        </span>
                        <span className="font-bold text-slate-900">₹{order.total}</span>
                      </div>
                      {order.razorpay_payment_id && (
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-slate-500">
                            Razorpay Payment ID
                          </span>
                          <span className="font-mono text-slate-700">
                            {order.razorpay_payment_id}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        disabled={isBusy}
                        value={order.payment_status}
                        onChange={(e) =>
                          handleUpdateStatus(order.id, {
                            payment_status: e.target.value,
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#6FC341] focus:outline-none disabled:opacity-50"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            Pay: {s.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>

                      <select
                        disabled={isBusy}
                        value={order.order_status}
                        onChange={(e) =>
                          handleUpdateStatus(order.id, {
                            order_status: e.target.value,
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#6FC341] focus:outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            Order: {s.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
                    <div className="space-y-2.5 lg:col-span-8">
                      {(order.items ?? []).map((item, idx) => (
                        <div
                          key={`${order.id}-${item.sku}-${idx}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {item.name}
                            </p>
                            <p className="text-slate-500">
                              <span className="font-mono">{item.sku}</span> • {item.color} • Size{' '}
                              {item.size} • Qty {item.quantity}
                            </p>
                          </div>
                          <div className="shrink-0 font-bold text-slate-900">
                            ₹{item.price * item.quantity}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs lg:col-span-4">
                      <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                        Shipping Address ({order.delivery_speed})
                      </p>
                      <p className="font-semibold text-slate-900">
                        {order.customer?.fullName || '—'}
                      </p>
                      <p className="text-slate-600">{order.customer?.mobile || '—'}</p>
                      <p className="mt-1 text-slate-600">
                        {[
                          order.customer?.houseNo,
                          order.customer?.street,
                          order.customer?.landmark,
                          order.customer?.city,
                          order.customer?.state,
                          order.customer?.pincode,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#6FC341]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

