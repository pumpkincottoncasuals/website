import type { Metadata } from 'next';
import React from 'react';
import { Cookie } from 'lucide-react';
import { PolicyLayout, POLICY_LAST_UPDATED, PolicySection } from '@/components/common/policy-layout';
import { CookiePreferencesPanel } from '@/components/common/cookie-preferences';
import { BUSINESS_INFO } from '@/lib/business-info';

export const metadata: Metadata = {
  title: `Cookie Policy & Consent Preferences | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Learn how ${BUSINESS_INFO.brandName} uses cookies and local storage, and manage your consent preferences.`,
};

const SECTIONS: PolicySection[] = [
  {
    id: 'what-are-cookies',
    title: 'What Are Cookies & Local Storage?',
    content: (
      <p>
        Cookies and browser local storage are small data files stored on your device when you visit a website. They help keep your shopping bag intact, remember your delivery PIN code, and help us understand how shoppers navigate our storefront so we can improve your experience.
      </p>
    ),
  },
  {
    id: 'types-of-cookies',
    title: 'Categories of Cookies We Use',
    content: (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#DADADA] bg-[#F8F9FA] text-[#212121]">
              <th className="py-2.5 px-3 font-bold">Category</th>
              <th className="py-2.5 px-3 font-bold">Purpose</th>
              <th className="py-2.5 px-3 font-bold">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEF]">
            <tr>
              <td className="py-2.5 px-3 font-medium text-[#212121]">Strictly Necessary</td>
              <td className="py-2.5 px-3">Shopping cart state, wishlist, checkout validation, and consent record.</td>
              <td className="py-2.5 px-3">Session / Persistent</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-medium text-[#212121]">Functional Preferences</td>
              <td className="py-2.5 px-3">Delivery PIN code, recently viewed products, and UI preferences.</td>
              <td className="py-2.5 px-3">Up to 12 months</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-medium text-[#212121]">Analytics (Microsoft Clarity)</td>
              <td className="py-2.5 px-3">Aggregated heatmaps and usability insights to fix broken flows.</td>
              <td className="py-2.5 px-3">Up to 12 months</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-medium text-[#212121]">Payment Security (Razorpay)</td>
              <td className="py-2.5 px-3">Fraud-prevention tokens set during online checkout by Razorpay.</td>
              <td className="py-2.5 px-3">Session</td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: 'browser-controls',
    title: 'Managing Cookies in Your Browser',
    content: (
      <p>
        In addition to the consent controls above, you can clear or block cookies at any time through your browser settings (Chrome, Safari, Firefox, Edge). Please note that disabling strictly necessary storage may prevent your shopping bag or checkout from functioning properly.
      </p>
    ),
  },
];

export default function CookiePolicyPage() {
  return (
    <PolicyLayout
      title="Cookie Policy & Consent Preferences"
      subtitle={`Understand how ${BUSINESS_INFO.brandName} uses cookies and browser storage, and customize your preferences anytime.`}
      icon={<Cookie className="h-6 w-6" />}
      lastUpdated={POLICY_LAST_UPDATED}
      currentPath="/cookie-policy"
      sections={SECTIONS}
    >
      <CookiePreferencesPanel />
    </PolicyLayout>
  );
}

