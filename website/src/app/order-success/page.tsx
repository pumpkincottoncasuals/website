'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ArrowRight,
  Printer,
} from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business-info';

interface OrderReceiptItem {
  sku: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  originalPrice: number;
}

interface OrderReceipt {
  orderId: string;
  createdAt: string;
  customer: {
    fullName: string;
    mobile: string;
    pincode: string;
    houseNo: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
  };
  items: OrderReceiptItem[];
  deliverySpeed: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || 'PUM-849201';
  const [orderAmount] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('last_order_amount');
      return saved ? `₹${saved}` : '₹1,198';
    }
    return '₹1,198';
  });
  const [orderDetails] = useState<OrderReceipt | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('last_order_details');
        if (raw) {
          const parsed = JSON.parse(raw) as OrderReceipt;
          if (!searchParams.get('orderId') || parsed.orderId === searchParams.get('orderId')) {
            return parsed;
          }
        }
      } catch {
        return null;
      }
    }
    return null;
  });

  return (
    <div className="w-full bg-[#FAFAFA] py-12 print:bg-white print:py-0">
      <div className="mx-auto max-w-[800px] px-4 print:max-w-full print:px-0">
        {/* Main Card */}
        <div className="rounded-md border border-[#DADADA] bg-white p-6 sm:p-10 shadow-xs text-center print:border-0 print:shadow-none print:p-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5E9] text-[#208833] print:hidden">
            <CheckCircle2 className="h-10 w-10" />
          </div>

          <span className="rounded-xs bg-[#E8F5E9] px-2.5 py-0.5 text-xs font-bold text-[#2E7D32] print:hidden">
            Order Successfully Placed
          </span>

          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#212121] print:text-xl">
            Thank You for Shopping {BUSINESS_INFO.brandName}!
          </h1>

          <p className="mt-2 text-xs sm:text-sm text-[#575757] max-w-md mx-auto print:hidden">
            We have received your order. A confirmation SMS with live courier tracking details has been sent to your mobile.
          </p>

          {/* Details Box */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xs border border-[#E0E0E0] bg-[#F8F8F8] p-4 text-xs text-left">
            <div>
              <span className="text-[#757575] block">Order / Invoice Number</span>
              <strong className="text-sm font-bold text-[#212121] font-mono">{orderId}</strong>
            </div>
            <div>
              <span className="text-[#757575] block">Estimated Delivery</span>
              <strong className="text-sm font-bold text-[#208833]">Within 2-3 Days</strong>
            </div>
            <div>
              <span className="text-[#757575] block">Total Amount Paid</span>
              <strong className="text-sm font-bold text-[#212121]">{orderAmount}</strong>
            </div>
          </div>

          {/* Order Details, Invoice & Receipt Line Items */}
          {orderDetails && (
            <div className="mt-6 rounded-xs border border-[#E0E0E0] bg-white p-4 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F0F0] pb-3 mb-3">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#212121]">
                    Order Details &amp; Tax Invoice — {BUSINESS_INFO.businessName} ({BUSINESS_INFO.brandName})
                  </h2>
                  <p className="text-[11px] text-[#757575]">
                    Seller: {BUSINESS_INFO.address} • Care: {BUSINESS_INFO.customerCare} • {BUSINESS_INFO.email}
                  </p>
                  <p className="text-[11px] text-[#757575]">
                    Billed to: {orderDetails.customer.fullName} ({orderDetails.customer.mobile}) •{' '}
                    {orderDetails.customer.houseNo}, {orderDetails.customer.street},{' '}
                    {orderDetails.customer.city} - {orderDetails.customer.pincode}
                  </p>
                </div>
                <span className="rounded bg-[#F8F8F8] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#575757]">
                  Payment: {orderDetails.paymentMethod}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E0E0E0] text-[11px] font-semibold uppercase text-[#757575]">
                      <th className="py-2 pr-2">Item</th>
                      <th className="py-2 px-2">SKU</th>
                      <th className="py-2 px-2">Color</th>
                      <th className="py-2 px-2">Size</th>
                      <th className="py-2 px-2 text-right">Qty</th>
                      <th className="py-2 pl-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F5F5]">
                    {orderDetails.items.map((item, idx) => (
                      <tr key={`${item.sku}-${idx}`}>
                        <td className="py-2 pr-2 font-medium text-[#212121]">
                          {item.name}
                        </td>
                        <td className="py-2 px-2 font-mono text-[11px] text-[#363636]">
                          {item.sku}
                        </td>
                        <td className="py-2 px-2 capitalize text-[#484848]">
                          {item.color}
                        </td>
                        <td className="py-2 px-2 uppercase font-semibold text-[#212121]">
                          {item.size}
                        </td>
                        <td className="py-2 px-2 text-right text-[#484848]">
                          {item.quantity}
                        </td>
                        <td className="py-2 pl-2 text-right font-bold text-[#212121]">
                          ₹{item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 border-t border-[#E0E0E0] pt-3 space-y-1 text-xs text-[#575757]">
                <div className="flex justify-between">
                  <span>MRP Subtotal</span>
                  <span>₹{orderDetails.subtotal}</span>
                </div>
                {orderDetails.discount > 0 && (
                  <div className="flex justify-between text-[#208833]">
                    <span>Savings &amp; Discounts</span>
                    <span>- ₹{orderDetails.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery ({orderDetails.deliverySpeed})</span>
                  <span>{orderDetails.deliveryFee === 0 ? 'FREE' : `₹${orderDetails.deliveryFee}`}</span>
                </div>
                <div className="flex justify-between border-t border-[#F0F0F0] pt-1.5 text-sm font-bold text-[#212121]">
                  <span>Total Paid</span>
                  <span>₹{orderDetails.total}</span>
                </div>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="mt-8 border-t border-[#F5F5F5] pt-6 text-left print:hidden">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#363636] mb-4">
              Order Fulfillment Journey
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xs border border-[#C8E6C9] bg-[#F1F8E9] p-3">
                <span className="text-[10px] font-bold text-[#2E7D32] block">STEP 1</span>
                <p className="font-semibold text-[#212121]">Order Placed</p>
                <p className="text-[11px] text-[#757575]">Verified &amp; confirmed</p>
              </div>

              <div className="rounded-xs border border-[#E0E0E0] bg-white p-3">
                <span className="text-[10px] font-bold text-[#757575] block">STEP 2</span>
                <p className="font-semibold text-[#212121]">Cotton Quality Check</p>
                <p className="text-[11px] text-[#757575]">Sanitised &amp; hand-packed</p>
              </div>

              <div className="rounded-xs border border-[#E0E0E0] bg-white p-3">
                <span className="text-[10px] font-bold text-[#757575] block">STEP 3</span>
                <p className="font-semibold text-[#212121]">Dispatched</p>
                <p className="text-[11px] text-[#757575]">Air Express Courier</p>
              </div>

              <div className="rounded-xs border border-[#E0E0E0] bg-white p-3">
                <span className="text-[10px] font-bold text-[#757575] block">STEP 4</span>
                <p className="font-semibold text-[#212121]">Doorstep Delivery</p>
                <p className="text-[11px] text-[#757575]">Delivered to little one</p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xs border border-[#DADADA] bg-white px-5 py-2.5 text-xs font-semibold text-[#363636] hover:bg-[#F8F8F8]"
            >
              <Printer className="h-4 w-4" />
              <span>Print Receipt / Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#6FC341] border-t-transparent" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
