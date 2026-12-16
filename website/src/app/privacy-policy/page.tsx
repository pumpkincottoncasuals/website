import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Privacy Policy | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Learn how ${BUSINESS_INFO.businessName} (${BUSINESS_INFO.brandName}) collects, uses, stores, and protects your personal information.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'overview',
    title: 'Overview & Scope',
    content: (
      <>
        <p>
          Welcome to <strong className="text-[#212121]">{BUSINESS_INFO.brandName}</strong>, operated by{' '}
          <strong className="text-[#212121]">{BUSINESS_INFO.businessName}</strong> (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;), located at {BUSINESS_INFO.address}. We value your trust and are committed to protecting your privacy in accordance with applicable Indian data protection laws, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, share, and safeguard your personal information when you visit our website, browse our children&apos;s cotton apparel catalog, or place an order with us.
        </p>
      </>
    ),
  },
  {
    id: 'information-collected',
    title: 'Information We Collect',
    content: (
      <>
        <p>We collect information that you provide directly to us as well as limited technical data when you use our storefront:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">Order &amp; Delivery Details:</strong> Full name, mobile number, email address, shipping address, city, state, and 6-digit PIN code required to fulfill and deliver your order.
          </li>
          <li>
            <strong className="text-[#212121]">Transaction Metadata:</strong> Order ID, purchased items, order total, payment method selected (UPI, Card, Netbanking, or Cash on Delivery), and payment gateway reference IDs. We do <em>not</em> store full card numbers, CVVs, or UPI PINs.
          </li>
          <li>
            <strong className="text-[#212121]">Customer Support Communications:</strong> Messages, return/exchange requests, or feedback sent via email ({BUSINESS_INFO.email}), phone, or WhatsApp ({BUSINESS_INFO.whatsappNumber}).
          </li>
          <li>
            <strong className="text-[#212121]">Device &amp; Usage Data:</strong> Browser type, device screen size, pages visited, cart/wishlist items stored locally in your browser, and anonymized interaction metrics (such as Microsoft Clarity session insights) when analytics cookies are enabled.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How We Use Your Information',
    content: (
      <>
        <p>Your information is used strictly for legitimate business and order-fulfillment purposes:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Processing, packing, shipping, and delivering your orders across India.</li>
          <li>Sending order confirmations, invoice receipts, tracking updates, and return/refund status notifications via email, SMS, or WhatsApp.</li>
          <li>Facilitating Cash on Delivery (COD) verification and processing refunds for returned or cancelled orders.</li>
          <li>Improving website performance, sizing guidance, and product availability based on aggregated browsing patterns.</li>
          <li>Preventing fraudulent transactions, unauthorized access, and complying with tax or legal obligations.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sharing-disclosure',
    title: 'Sharing & Third-Party Partners',
    content: (
      <>
        <p>
          We never sell or rent your personal data to third-party marketers. We share only the minimum necessary details with trusted service providers who help operate our store:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">Payment Processors:</strong> Razorpay processes online payments (UPI, cards, wallets, netbanking) under PCI-DSS compliant encryption.
          </li>
          <li>
            <strong className="text-[#212121]">Courier &amp; Logistics Partners:</strong> Delivery partners receive your name, shipping address, and phone number solely to complete doorstep delivery and return pickups.
          </li>
          <li>
            <strong className="text-[#212121]">Infrastructure &amp; Communication Tools:</strong> Cloud database hosting, transactional email providers, and analytics tools (such as Microsoft Clarity) operating under confidentiality obligations.
          </li>
          <li>
            <strong className="text-[#212121]">Legal Requirements:</strong> Government or law enforcement authorities when required by applicable law, court order, or regulatory compliance.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'children-privacy',
    title: "Children's Privacy",
    content: (
      <p>
        While {BUSINESS_INFO.brandName} designs apparel for newborns, toddlers, and children, our website is intended for purchase and use by parents, guardians, and adults aged 18 or older. We do not knowingly collect personal information directly from children under 18. If you believe a minor has provided personal data to us without parental consent, please email us at{' '}
        <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
          {BUSINESS_INFO.email}
        </a>{' '}
        and we will promptly delete it.
      </p>
    ),
  },
  {
    id: 'data-security-retention',
    title: 'Data Security & Retention',
    content: (
      <>
        <p>
          We use HTTPS/TLS encryption across our storefront, role-restricted access controls for order records, and industry-standard payment tokenization through Razorpay.
        </p>
        <p>
          Order and invoice records are retained for as long as needed to provide customer support, process returns/exchanges, and satisfy Indian GST and accounting record-keeping requirements.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your Privacy Rights & Choices',
    content: (
      <>
        <p>You may request to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Access or obtain a summary of the personal information associated with your orders.</li>
          <li>Correct inaccurate shipping or contact details.</li>
          <li>Request deletion of your personal data, subject to statutory tax and order-audit retention requirements.</li>
          <li>
            Manage your cookie and analytics consent preferences at any time via our{' '}
            <Link href="/cookie-policy" className="text-[#146AFF] hover:underline">
              Cookie Policy &amp; Consent Preferences
            </Link>{' '}
            page.
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`How ${BUSINESS_INFO.businessName} (${BUSINESS_INFO.brandName}) collects, uses, and protects your personal information when you shop with us.`}
      icon={<Lock className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/privacy-policy"
      sections={SECTIONS}
    />
  );
}

