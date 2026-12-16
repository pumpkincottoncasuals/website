import type { Metadata } from 'next';
import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Payment & Security Disclosure | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Learn about accepted payment methods, Razorpay PCI-DSS security, SSL encryption, and Cash on Delivery safeguards at ${BUSINESS_INFO.brandName}.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'accepted-methods',
    title: 'Accepted Payment Methods',
    content: (
      <>
        <p>
          We offer multiple convenient and secure ways to pay for your {BUSINESS_INFO.brandName} orders in Indian Rupees (INR ₹):
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#212121]">UPI:</strong> Google Pay, PhonePe, Paytm, BHIM, and all major UPI apps.
          </li>
          <li>
            <strong className="text-[#212121]">Credit &amp; Debit Cards:</strong> Visa, Mastercard, RuPay, and Maestro cards issued in India.
          </li>
          <li>
            <strong className="text-[#212121]">Netbanking &amp; Wallets:</strong> Supported Indian banks and popular digital wallets via Razorpay.
          </li>
          <li>
            <strong className="text-[#212121]">Cash on Delivery (COD):</strong> Available on eligible PIN codes; pay in cash or via UPI to the courier executive at your doorstep.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'razorpay-pci',
    title: 'PCI-DSS Compliance & Payment Gateway Security',
    content: (
      <>
        <p>
          All online transactions on {BUSINESS_INFO.brandName} are processed through <strong className="text-[#212121]">Razorpay</strong>, a PCI-DSS Level 1 certified payment gateway in India.
        </p>
        <p>
          {BUSINESS_INFO.businessName} never sees, processes, or stores your full debit/credit card number, CVV, expiry date, or UPI PIN on our servers. All sensitive payment credentials are entered directly into Razorpay&apos;s encrypted checkout interface.
        </p>
      </>
    ),
  },
  {
    id: 'encryption-3ds',
    title: 'SSL/TLS Encryption & 2-Factor Authentication',
    content: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>
          <strong className="text-[#212121]">256-Bit TLS Encryption:</strong> All traffic between your browser and our storefront is encrypted using HTTPS/TLS.
        </li>
        <li>
          <strong className="text-[#212121]">RBI-Mandated 2FA / 3D Secure:</strong> Card and netbanking transactions are protected by OTP / 3D Secure verification as required by the Reserve Bank of India.
        </li>
        <li>
          <strong className="text-[#212121]">Signature Verification:</strong> Every Razorpay payment is cryptographically verified on our server before an order is confirmed.
        </li>
      </ul>
    ),
  },
  {
    id: 'failed-transactions',
    title: 'Failed Transactions & Auto-Reversals',
    content: (
      <p>
        If your bank account or UPI is debited during a failed or timed-out payment attempt, the amount is automatically reversed by your bank or Razorpay within <strong className="text-[#212121]">5–7 business days</strong>. If you need assistance tracking a failed debit, share your Razorpay Payment ID or bank reference number with us at{' '}
        <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
          {BUSINESS_INFO.email}
        </a>
        .
      </p>
    ),
  },
  {
    id: 'fraud-prevention',
    title: 'Fraud Prevention & Phishing Warning',
    content: (
      <p>
        {BUSINESS_INFO.businessName} ({BUSINESS_INFO.brandName}) will <strong className="text-[#212121]">never</strong> call, SMS, or WhatsApp you asking for your OTP, ATM PIN, CVV, or UPI PIN to confirm an order, release a delivery, or process a refund. Always verify that you are paying on our official website or through an official Razorpay prompt.
      </p>
    ),
  },
];

export default function PaymentSecurityPage() {
  return (
    <PolicyLayout
      title="Payment & Security Disclosure"
      subtitle={`How ${BUSINESS_INFO.brandName} keeps your online payments, UPI transactions, and personal details safe.`}
      icon={<ShieldCheck className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/payment-security"
      sections={SECTIONS}
    />
  );
}

