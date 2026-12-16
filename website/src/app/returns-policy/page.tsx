import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { RotateCcw, ArrowRight } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Return, Refund & Cancellation Policy | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `7-day easy doorstep returns, size exchanges, instant refunds, and order cancellation policy for ${BUSINESS_INFO.brandName}.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'return-eligibility',
    title: '7-Day Return & Exchange Eligibility',
    content: (
      <>
        <p>
          All frocks, t-shirts, shirts, shorts, sets, night suits, and rompers can be returned or exchanged within <strong className="text-[#212121]">7 days of delivery</strong>, provided the garment is unused, unwashed, unstained, and has all original tags and packaging intact.
        </p>
        <p>
          Free size exchanges are subject to stock availability. If the requested size is out of stock, we will issue a full refund to your original payment method or preferred UPI ID.
        </p>
      </>
    ),
  },
  {
    id: 'non-returnable',
    title: 'Hygiene & Non-Returnable Items',
    content: (
      <p>
        For infant hygiene and newborn skin safety, cloth nappies, innerwear, and feeding bibs cannot be returned once their inner hygienic heat seal is broken, unless there is a manufacturing defect or wrong item delivered. Clearance items marked &ldquo;Final Sale&rdquo; are eligible for exchange only in case of a damaged or incorrect item.
      </p>
    ),
  },
  {
    id: 'cancellation-policy',
    title: 'Order Cancellation Policy',
    content: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">Before Dispatch:</strong> You can cancel your order anytime before it is handed over to our courier partner (typically before 2:00 PM IST on working days) by contacting us on{' '}
            <a href={BUSINESS_INFO.whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[#146AFF] hover:underline">
              WhatsApp ({BUSINESS_INFO.whatsappNumber})
            </a>{' '}
            or emailing{' '}
            <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
              {BUSINESS_INFO.email}
            </a>{' '}
            with your Order ID. Prepaid cancellations receive a 100% refund.
          </li>
          <li>
            <strong className="text-[#212121]">After Dispatch:</strong> Once an order has been shipped, it cannot be cancelled mid-transit. You may refuse delivery at the doorstep or initiate a 7-day return once delivered.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'refund-timelines',
    title: 'Refund Methods & Timelines',
    content: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">Prepaid Orders (UPI / Card / Netbanking):</strong> Refunds are initiated within 24 hours of quality check at pickup/warehouse and credited back to the original payment source within <strong className="text-[#212121]">3–5 business days</strong> (UPI refunds often reflect within 2–4 hours).
          </li>
          <li>
            <strong className="text-[#212121]">Cash on Delivery (COD) Orders:</strong> Our customer care team ({BUSINESS_INFO.customerCare}, {BUSINESS_INFO.workingHours}) will collect your preferred UPI ID (Google Pay, PhonePe, Paytm) or bank account details and transfer the refund within 24–48 hours of pickup verification.
          </li>
          <li>
            <strong className="text-[#212121]">Shipping Fees:</strong> Original express delivery charges (if any) are non-refundable unless the return is due to a damaged, defective, or wrong item sent by us.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'damaged-wrong-item',
    title: 'Damaged, Defective, or Wrong Item Received',
    content: (
      <p>
        If you receive a defective garment or an incorrect size/style, please notify us within <strong className="text-[#212121]">48 hours of delivery</strong> with a photo of the item and tag. We will arrange a priority pickup and free replacement or full refund at zero extra cost.
      </p>
    ),
  },
];

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      title="Return, Refund & Cancellation Policy"
      subtitle="We want every little one to feel happy and completely comfortable. Enjoy 7-day easy doorstep returns, free size exchanges, and transparent cancellations."
      icon={<RotateCcw className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/returns-policy"
      sections={SECTIONS}
    >
      {/* 3-Step Return Process */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="rounded-md border border-[#DADADA] p-5 text-center bg-[#FDFDFD]">
          <span className="flex h-10 w-10 mx-auto items-center justify-center rounded-full bg-[#E8F5E9] text-xs font-bold text-[#2E7D32] mb-3">
            1
          </span>
          <h3 className="text-sm font-bold text-[#212121] mb-1">Initiate in 1-Click</h3>
          <p className="text-xs text-[#575757]">
            Head to Track Order or{' '}
            <a
              href={BUSINESS_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#146AFF] font-medium hover:underline"
            >
              WhatsApp our team ({BUSINESS_INFO.whatsappNumber})
            </a>{' '}
            with your Order ID. Choose Return for refund or Free Size Exchange.
          </p>
        </div>

        <div className="rounded-md border border-[#DADADA] p-5 text-center bg-[#FDFDFD]">
          <span className="flex h-10 w-10 mx-auto items-center justify-center rounded-full bg-[#E8F5E9] text-xs font-bold text-[#2E7D32] mb-3">
            2
          </span>
          <h3 className="text-sm font-bold text-[#212121] mb-1">Doorstep Pickup</h3>
          <p className="text-xs text-[#575757]">
            Our courier executive will arrive within 24–48 hours. No need to print return labels or find a box.
          </p>
        </div>

        <div className="rounded-md border border-[#DADADA] p-5 text-center bg-[#FDFDFD]">
          <span className="flex h-10 w-10 mx-auto items-center justify-center rounded-full bg-[#E8F5E9] text-xs font-bold text-[#2E7D32] mb-3">
            3
          </span>
          <h3 className="text-sm font-bold text-[#212121] mb-1">Fast Refund / Swap</h3>
          <p className="text-xs text-[#575757]">
            Refund is credited directly back to your original payment method or UPI ID within 2–4 hours of pickup verification.
          </p>
        </div>
      </div>

      <div className="mb-8 flex justify-center">
        <Link
          href="/track-order"
          className="inline-flex items-center gap-2 rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors"
        >
          <span>Initiate Return / Exchange via Order ID</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </PolicyLayout>
  );
}
