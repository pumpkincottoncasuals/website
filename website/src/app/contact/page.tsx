import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { MapPin, PhoneCall, MessageCircle, Mail, Clock, ArrowRight } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business-info';
import { ContactForm } from '@/components/common/contact-form';

export const metadata: Metadata = {
  title: `Contact Us | ${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.businessName}`,
  description: `Get in touch with ${BUSINESS_INFO.businessName} (${BUSINESS_INFO.brandName}) for order support, returns, sizing help, or wholesale inquiries.`,
};

export default function ContactPage() {
  return (
    <div className="w-full bg-white pb-16">
      {/* Header Banner */}
      <div className="border-b border-[#DADADA] bg-gradient-to-r from-[#FFF8E7] via-[#F8F9FA] to-[#E8F5E9] py-10">
        <div className="mx-auto max-w-[1012px] px-4 text-center">
          <span className="rounded-xs bg-[#208833] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            Customer Care
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-[#212121]">
            Contact {BUSINESS_INFO.brandName}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#575757] max-w-xl mx-auto leading-relaxed">
            Have a question about sizing, your order, or a return pickup? Our team at {BUSINESS_INFO.businessName} is happy to help.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1012px] px-4 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact Info Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-md border border-[#DADADA] bg-[#FAF8F5] p-5 space-y-4 text-xs text-[#575757]">
              <h2 className="text-sm font-bold text-[#212121]">
                {BUSINESS_INFO.businessName} ({BUSINESS_INFO.brandName})
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#FF7043] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">Address</p>
                  <p>{BUSINESS_INFO.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <PhoneCall className="h-4 w-4 text-[#208833] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">Phone &amp; Customer Care</p>
                  <p>
                    <a href={BUSINESS_INFO.primaryPhoneHref} className="text-[#146AFF] hover:underline">
                      {BUSINESS_INFO.mobileNumbers[0]}
                    </a>
                    {' / '}
                    <a href={BUSINESS_INFO.secondaryPhoneHref} className="text-[#146AFF] hover:underline">
                      {BUSINESS_INFO.mobileNumbers[1]}
                    </a>
                  </p>
                  <p className="text-[11px] text-[#757575]">Care: {BUSINESS_INFO.customerCare}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="h-4 w-4 text-[#208833] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">WhatsApp Support</p>
                  <a
                    href={BUSINESS_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#146AFF] hover:underline"
                  >
                    {BUSINESS_INFO.whatsappNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#FF7043] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">Email</p>
                  <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline break-all">
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#E6E6E6] pt-3">
                <Clock className="h-4 w-4 text-[#363636] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">Working Hours</p>
                  <p>{BUSINESS_INFO.workingHours}</p>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[#DADADA] bg-white p-5 space-y-2 text-xs">
              <h3 className="font-bold text-[#212121]">Quick Self-Service</h3>
              <div className="space-y-1.5">
                <Link href="/track-order" className="flex items-center justify-between text-[#146AFF] hover:underline py-0.5">
                  <span>Track Your Order</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/returns-policy" className="flex items-center justify-between text-[#146AFF] hover:underline py-0.5">
                  <span>Returns, Refunds &amp; Cancellation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/shipping-policy" className="flex items-center justify-between text-[#146AFF] hover:underline py-0.5">
                  <span>Shipping &amp; Delivery Policy</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-3 rounded-md border border-[#DADADA] bg-white p-6">
            <h2 className="text-base font-bold text-[#212121] mb-1">Send Us a Message</h2>
            <p className="text-xs text-[#575757] mb-5">
              Fill out the form below and our support team will get back to you within 24 working hours.
            </p>
            <ContactForm />
          </div>
        </div>

        {/* Google Maps Location */}
        <div className="mt-8 rounded-md border border-[#DADADA] bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DADADA] bg-[#FAF8F5] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#FF7043] shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-[#212121]">Visit Us</h2>
                <p className="text-xs text-[#575757]">
                  {BUSINESS_INFO.businessName} — {BUSINESS_INFO.address}
                </p>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS_INFO.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#146AFF] hover:underline"
            >
              <span>Open in Google Maps</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="w-full h-72 sm:h-80 bg-[#F8F9FA]">
            <iframe
              title={`${BUSINESS_INFO.businessName} Location Map`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(BUSINESS_INFO.address)}&output=embed`}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  );
}

