import React from 'react';
import Link from 'next/link';
import { Calendar, Mail, PhoneCall, MapPin, ShieldCheck } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business-info';

export const POLICY_LAST_UPDATED = 'December 16, 2026';

export interface PolicySection {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface PolicyLayoutProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  lastUpdated?: string;
  currentPath: string;
  sections: PolicySection[];
  children?: React.ReactNode;
}

const POLICY_LINKS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/shipping-policy', label: 'Shipping & Delivery' },
  { href: '/returns-policy', label: 'Returns, Refunds & Cancellation' },
  { href: '/cookie-policy', label: 'Cookie Policy' },
  { href: '/payment-security', label: 'Payment & Security' },
];

export function PolicyLayout({
  title,
  subtitle,
  icon,
  lastUpdated = POLICY_LAST_UPDATED,
  currentPath,
  sections,
  children,
}: PolicyLayoutProps) {
  return (
    <div className="w-full bg-white pb-16">
      {/* Header Banner */}
      <div className="border-b border-[#DADADA] bg-gradient-to-r from-[#FFF8E7] via-[#F8F9FA] to-[#E8F5E9] py-10">
        <div className="mx-auto max-w-[1012px] px-4 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F5E9] text-[#208833]">
            {icon}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#212121]">{title}</h1>
          <p className="mt-2 text-xs sm:text-sm text-[#575757] max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#DADADA] bg-white px-3.5 py-1 text-[11px] font-medium text-[#575757]">
            <Calendar className="h-3.5 w-3.5 text-[#208833]" />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Policy Quick Navigation */}
      <div className="border-b border-[#EFEFEF] bg-[#FAFAFA]">
        <div className="mx-auto max-w-[1012px] px-4 py-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {POLICY_LINKS.map((link) => {
              const isActive = link.href === currentPath;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xs px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#208833] text-white'
                      : 'bg-white border border-[#DADADA] text-[#575757] hover:border-[#6FC341] hover:text-[#212121]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-[1012px] px-4 pt-8">
        {children}

        {/* Table of Contents */}
        {sections.length > 0 && (
          <div className="mb-8 rounded-md border border-[#DADADA] bg-[#FAF8F5] p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#212121] mb-3">
              On This Page
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {sections.map((section, idx) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="text-[#575757] hover:text-[#208833] hover:underline py-0.5"
                >
                  {idx + 1}. {section.title}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Policy Sections */}
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-md border border-[#DADADA] bg-white p-6"
            >
              <h2 className="text-base font-bold text-[#212121] mb-3">
                {idx + 1}. {section.title}
              </h2>
              <div className="space-y-3 text-xs sm:text-[13px] text-[#575757] leading-relaxed">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        {/* Contact / Grievance Box */}
        <div className="mt-10 rounded-md border border-[#DADADA] bg-[#F8F9FA] p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F5E9] text-[#208833]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-2 text-xs text-[#575757]">
              <h3 className="text-sm font-bold text-[#212121]">
                Questions or Grievance Redressal
              </h3>
              <p>
                If you have any questions about this policy or need assistance with an order, please contact{' '}
                <strong className="text-[#212121]">{BUSINESS_INFO.businessName}</strong> ({BUSINESS_INFO.brandName}):
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#FF7043]" />
                  <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
                    {BUSINESS_INFO.email}
                  </a>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PhoneCall className="h-3.5 w-3.5 text-[#208833]" />
                  <a href={BUSINESS_INFO.primaryPhoneHref} className="text-[#212121] hover:underline">
                    {BUSINESS_INFO.mobileDisplay}
                  </a>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#FF7043]" />
                  <span>{BUSINESS_INFO.address}</span>
                </span>
              </div>
              <p className="text-[11px] text-[#757575]">
                Customer Support Hours: {BUSINESS_INFO.workingHours}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

