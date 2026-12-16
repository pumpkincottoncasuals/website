import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Terms & Conditions | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Terms and Conditions governing the use of the ${BUSINESS_INFO.brandName} online storefront operated by ${BUSINESS_INFO.businessName}.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    content: (
      <p>
        By accessing or placing an order on the <strong className="text-[#212121]">{BUSINESS_INFO.brandName}</strong> website operated by{' '}
        <strong className="text-[#212121]">{BUSINESS_INFO.businessName}</strong> ({BUSINESS_INFO.address}), you agree to be bound by these Terms &amp; Conditions, along with our{' '}
        <Link href="/privacy-policy" className="text-[#146AFF] hover:underline">Privacy Policy</Link>,{' '}
        <Link href="/shipping-policy" className="text-[#146AFF] hover:underline">Shipping &amp; Delivery Policy</Link>, and{' '}
        <Link href="/returns-policy" className="text-[#146AFF] hover:underline">Return, Refund &amp; Cancellation Policy</Link>. If you do not agree, please discontinue use of the site.
      </p>
    ),
  },
  {
    id: 'eligibility',
    title: 'Eligibility & Account Responsibilities',
    content: (
      <p>
        Purchases on our storefront may only be made by individuals who are 18 years of age or older and legally capable of entering into a binding contract under the Indian Contract Act, 1872. You are responsible for providing accurate, complete, and up-to-date contact and delivery details when placing an order.
      </p>
    ),
  },
  {
    id: 'products-pricing',
    title: 'Products, Sizing & Pricing',
    content: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">Product Representation:</strong> We make every effort to display fabric textures, prints, and pastel colors accurately. Minor color variations may occur due to screen calibration or natural dye batches.
          </li>
          <li>
            <strong className="text-[#212121]">Pricing &amp; Taxes:</strong> All prices are listed in Indian Rupees (INR ₹) and are inclusive of applicable GST unless stated otherwise. Shipping charges, if any, are shown clearly at checkout prior to payment.
          </li>
          <li>
            <strong className="text-[#212121]">Pricing Errors:</strong> In the rare event of a typographical or system pricing error, we reserve the right to cancel the affected order and issue a full refund of any amount paid.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'orders-payments',
    title: 'Order Acceptance & Payment',
    content: (
      <>
        <p>
          An order confirmation email or order ID indicates receipt of your order request. Order acceptance occurs upon dispatch of the items from our warehouse. We reserve the right to limit quantities or cancel orders suspected of bulk reselling, invalid addresses, or payment anomalies.
        </p>
        <p>
          We accept online payments via Razorpay (UPI, Google Pay, PhonePe, Paytm, Visa/Mastercard/RuPay cards, and Netbanking) as well as Cash on Delivery (COD) for eligible PIN codes. Learn more on our{' '}
          <Link href="/payment-security" className="text-[#146AFF] hover:underline">
            Payment &amp; Security Disclosure
          </Link>{' '}
          page.
        </p>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    content: (
      <p>
        All content on this website—including the {BUSINESS_INFO.brandName} name, logo, garment designs, product photography, descriptions, graphics, and source code—is the intellectual property of {BUSINESS_INFO.businessName} or its licensors. You may not reproduce, distribute, modify, or commercially exploit any site content without prior written permission.
      </p>
    ),
  },
  {
    id: 'prohibited-use',
    title: 'Prohibited Conduct',
    content: (
      <p>
        You agree not to misuse the website by attempting unauthorized access, scraping product data, introducing malicious scripts, placing fraudulent COD orders, or abusing promotional coupon codes.
      </p>
    ),
  },
  {
    id: 'liability-indemnity',
    title: 'Limitation of Liability',
    content: (
      <p>
        To the fullest extent permitted by applicable law, {BUSINESS_INFO.businessName} shall not be liable for any indirect, incidental, or consequential damages arising from the use of this website or delays caused by force majeure events (such as severe weather, transport strikes, or courier disruptions). Our maximum aggregate liability for any order shall not exceed the total amount paid by you for that order.
      </p>
    ),
  },
  {
    id: 'governing-law',
    title: 'Governing Law & Jurisdiction',
    content: (
      <p>
        These Terms &amp; Conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or relating to your use of this website or orders placed with {BUSINESS_INFO.businessName} shall be subject to the exclusive jurisdiction of the competent courts in Kolkata, West Bengal.
      </p>
    ),
  },
];

export default function TermsAndConditionsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle={`Please read these terms carefully before browsing or placing an order with ${BUSINESS_INFO.brandName} (${BUSINESS_INFO.businessName}).`}
      icon={<FileText className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/terms-and-conditions"
      sections={SECTIONS}
    />
  );
}

