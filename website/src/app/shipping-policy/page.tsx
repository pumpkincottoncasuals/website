import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { Truck } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Shipping & Delivery Policy | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Shipping rates, free delivery over ₹499, express dispatch, and pan-India delivery timelines for ${BUSINESS_INFO.brandName}.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'coverage',
    title: 'Serviceable Locations',
    content: (
      <p>
        {BUSINESS_INFO.brandName} ships across <strong className="text-[#212121]">20,000+ Indian PIN codes</strong> from our fulfillment hub in Kolkata, West Bengal. You can verify delivery availability and estimated timelines for your area using the PIN code checker in our website header or footer before placing an order.
      </p>
    ),
  },
  {
    id: 'shipping-charges',
    title: 'Shipping Charges & Free Delivery',
    content: (
      <>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DADADA] bg-[#F8F9FA] text-[#212121]">
                <th className="py-2.5 px-3 font-bold">Delivery Method</th>
                <th className="py-2.5 px-3 font-bold">Order Value</th>
                <th className="py-2.5 px-3 font-bold">Shipping Fee</th>
                <th className="py-2.5 px-3 font-bold">Estimated Timeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF]">
              <tr>
                <td className="py-2.5 px-3 font-medium text-[#212121]">Standard Delivery</td>
                <td className="py-2.5 px-3">Above ₹499</td>
                <td className="py-2.5 px-3 font-semibold text-[#208833]">FREE</td>
                <td className="py-2.5 px-3">2–5 Business Days</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-[#212121]">Standard Delivery</td>
                <td className="py-2.5 px-3">₹499 or below</td>
                <td className="py-2.5 px-3">₹49</td>
                <td className="py-2.5 px-3">2–5 Business Days</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-[#212121]">Express Priority Delivery</td>
                <td className="py-2.5 px-3">Any order value</td>
                <td className="py-2.5 px-3">Standard Fee + ₹99</td>
                <td className="py-2.5 px-3">1–3 Business Days (Metro &amp; Tier-1 Cities)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[#757575]">
          * Free shipping threshold (above ₹499) is calculated on the cart subtotal before promotional discounts.
        </p>
      </>
    ),
  },
  {
    id: 'dispatch-timelines',
    title: 'Order Processing & Dispatch',
    content: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>
          Orders placed before <strong className="text-[#212121]">2:00 PM IST</strong> (Monday to Saturday) are typically packed and handed over to our courier partner the same business day.
        </li>
        <li>
          Orders placed after 2:00 PM IST, on Sundays, or on public holidays are dispatched on the next working day.
        </li>
        <li>
          During festive sales or peak seasons, dispatch may take an additional 24 hours.
        </li>
      </ul>
    ),
  },
  {
    id: 'tracking',
    title: 'Order Tracking',
    content: (
      <p>
        Once your order is dispatched, you will receive an email and SMS/WhatsApp notification with your tracking details. You can also check live status anytime on our{' '}
        <Link href="/track-order" className="text-[#146AFF] hover:underline">
          Track Order
        </Link>{' '}
        page using your Order ID.
      </p>
    ),
  },
  {
    id: 'delivery-attempts',
    title: 'Delivery Attempts & Undelivered Packages',
    content: (
      <>
        <p>
          Our courier partners make up to <strong className="text-[#212121]">3 delivery attempts</strong> at your shipping address. If you are unavailable, the courier may call your registered mobile number to reschedule.
        </p>
        <p>
          If an order is returned to our warehouse due to an incorrect address, unreachable phone number, or repeated failed delivery attempts, our team will contact you to arrange re-dispatch (for prepaid orders) or cancel the order.
        </p>
      </>
    ),
  },
  {
    id: 'damaged-packages',
    title: 'Damaged or Tampered Packages',
    content: (
      <p>
        If you notice that the outer packaging is torn, opened, or tampered with at the time of delivery, please refuse acceptance or record an unboxing video and notify our customer care team within 24 hours at{' '}
        <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
          {BUSINESS_INFO.email}
        </a>{' '}
        or WhatsApp{' '}
        <a href={BUSINESS_INFO.whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[#146AFF] hover:underline">
          {BUSINESS_INFO.whatsappNumber}
        </a>
        .
      </p>
    ),
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping & Delivery Policy"
      subtitle="Fast, reliable pan-India delivery across 20,000+ PIN codes with free standard shipping on orders above ₹499."
      icon={<Truck className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/shipping-policy"
      sections={SECTIONS}
    />
  );
}

