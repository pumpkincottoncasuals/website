'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore } from '@/context/store-context';
import { BUSINESS_INFO } from '@/lib/business-info';
import {
  MapPin,
  ShieldCheck,
  RotateCcw,
  Truck,
  Heart,
  PhoneCall,
  Mail,
  CheckCircle,
  MessageCircle,
  Clock,
} from 'lucide-react';

export function Footer() {
  const { setLocation, showToast } = useStore();
  const [footerPincode, setFooterPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);

  const handleFooterPincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(footerPincode)) {
      setPincodeStatus('Please enter a valid 6-digit PIN code');
      return;
    }

    setLocation({
      pincode: footerPincode,
      city: 'Local Area',
      state: 'India',
      deliveryDays: '2-3 Business Days',
    });
    setPincodeStatus(`Available! Delivery within 2-3 days to ${footerPincode}`);
    showToast(`Checked delivery for ${footerPincode} - Serviceable!`);
  };

  return (
    <footer className="mt-auto border-t border-[#D4D4D4] bg-[#2E2E2E] text-white">
      {/* Trust Feature Strip */}
      <div className="border-b border-[#3D3D3D] bg-[#242424] py-6">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-4 px-4 sm:grid-cols-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3D3D3D] text-[#6FC341]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Soft Knit Fabrics</p>
              <p className="text-[11px] text-[#BDBDBD]">Sinker, Interlock &amp; Pollyfil</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3D3D3D] text-[#6FC341]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Free Shipping Over ₹499</p>
              <p className="text-[11px] text-[#BDBDBD]">Across 20,000+ Indian PIN codes</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3D3D3D] text-[#6FC341]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">7 Days Easy Return</p>
              <p className="text-[11px] text-[#BDBDBD]">Doorstep exchange guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3D3D3D] text-[#6FC341]">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Trusted by 2.5L+ Moms</p>
              <p className="text-[11px] text-[#BDBDBD]">Softest feel for sensitive skin</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Delivery Service Checker */}
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Delivery Checker (Section 8.4 from design.md) */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <Image
                src="/logo.png"
                alt={`${BUSINESS_INFO.brandName} Logo`}
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-full object-contain bg-white p-0.5"
              />
              <div>
                <span className="text-base font-bold text-[#FF7043] tracking-wide block leading-none">
                  {BUSINESS_INFO.brandName}
                </span>
                <span className="text-[11px] text-[#BDBDBD]">{BUSINESS_INFO.businessName}</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#BDBDBD] max-w-sm mb-4">
              Premium children&apos;s cotton apparel thoughtfully designed for playtime comfort, sensitive baby skin, and durability.
            </p>

            {/* Dark Theme Pincode Input (Section 8.4 in design.md) */}
            <div className="rounded-xs bg-[#242424] p-3.5 border border-[#3D3D3D] max-w-md">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-2">
                <MapPin className="h-4 w-4 text-[#FF7043]" />
                <span>Check Delivery Availability in Your City</span>
              </div>
              <form onSubmit={handleFooterPincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={footerPincode}
                  onChange={(e) => {
                    setFooterPincode(e.target.value.replace(/\D/g, ''));
                    if (pincodeStatus) setPincodeStatus(null);
                  }}
                  placeholder="Enter 6-digit Pincode"
                  className="w-full rounded-xs bg-[#3D3D3D] border border-[#2D2D2D] px-3 py-1.5 text-xs text-[#BDBDBD] placeholder-[#808080] outline-none focus:border-[#6FC341]"
                />
                <button
                  type="submit"
                  className="rounded-xs bg-[#6FC341] px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors shrink-0"
                >
                  Check
                </button>
              </form>
              {pincodeStatus && (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-[#6FC341]">
                  <CheckCircle className="h-3 w-3" />
                  {pincodeStatus}
                </p>
              )}
            </div>
          </div>

          {/* Column 1: Shop Collections */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white! mb-3">
              Cotton Collections
            </h4>
            <ul className="space-y-2 text-xs text-[#BDBDBD]">
              <li>
                <Link href="/shop" className="hover:text-white hover:underline">
                  All Catalogue
                </Link>
              </li>
              <li>
                <Link href="/shop?category=girls" className="hover:text-white hover:underline">
                  Girls Frocks &amp; Dresses
                </Link>
              </li>
              <li>
                <Link href="/shop?category=boys" className="hover:text-white hover:underline">
                  Boys Polo &amp; Shorts Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=unisex" className="hover:text-white hover:underline">
                  Unisex &amp; Newborn Essentials
                </Link>
              </li>
              <li>
                <Link href="/boutique/new-arrivals-up-to-14y" className="hover:text-white hover:underline">
                  Boutique Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?discount=40" className="hover:text-[#FC3B3B] hover:underline">
                  Clearance Sale (Up to 50% Off)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Quick Links & Customer Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider !text-white mb-3">
              Customer Support
            </h4>
            <ul className="space-y-2 text-xs text-[#BDBDBD]">
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-white hover:underline">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white hover:underline">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white hover:underline">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-white hover:underline">
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link href="/returns-policy" className="hover:text-white hover:underline">
                  Return, Refund &amp; Cancellation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Help */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white! mb-3">
              Reach Out to Us
            </h4>
            <div className="space-y-2.5 text-xs text-[#BDBDBD]">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#FF7043] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">{BUSINESS_INFO.businessName}</p>
                  <p className="text-[11px]">{BUSINESS_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <PhoneCall className="h-4 w-4 text-[#6FC341] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    <a href={BUSINESS_INFO.primaryPhoneHref} className="hover:underline">
                      {BUSINESS_INFO.mobileNumbers[0]}
                    </a>
                    {' / '}
                    <a href={BUSINESS_INFO.secondaryPhoneHref} className="hover:underline">
                      {BUSINESS_INFO.mobileNumbers[1]}
                    </a>
                  </p>
                  <p className="text-[11px]">Customer Care: {BUSINESS_INFO.customerCare}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-[#6FC341] shrink-0" />
                <a
                  href={BUSINESS_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:underline"
                >
                  WhatsApp: {BUSINESS_INFO.whatsappNumber}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#FF7043] shrink-0" />
                <a href={BUSINESS_INFO.emailHref} className="text-white hover:underline break-all">
                  {BUSINESS_INFO.email}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#BDBDBD] shrink-0 mt-0.5" />
                <span className="text-[11px]">{BUSINESS_INFO.workingHours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Policies Strip */}
        <div className="mt-10 border-t border-[#3D3D3D] pt-5 flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 text-[11px] text-[#BDBDBD]">
          <Link href="/privacy-policy" className="hover:text-white hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms-and-conditions" className="hover:text-white hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/shipping-policy" className="hover:text-white hover:underline">
            Shipping &amp; Delivery Policy
          </Link>
          <Link href="/returns-policy" className="hover:text-white hover:underline">
            Return, Refund &amp; Cancellation Policy
          </Link>
          <Link href="/cookie-policy" className="hover:text-white hover:underline">
            Cookie Policy &amp; Preferences
          </Link>
          <Link href="/payment-security" className="hover:text-white hover:underline">
            Payment &amp; Security Disclosure
          </Link>
        </div>

        {/* Bottom Bar: Copyright & Payment icons */}
        <div className="mt-4 border-t border-[#3D3D3D] pt-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#9E9E9E]">
          <p>© 2026 {BUSINESS_INFO.businessName} ({BUSINESS_INFO.brandName}). All rights reserved.</p>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="rounded-xs bg-[#3D3D3D] px-2 py-1 text-white">Razorpay Secure</span>
            <span className="rounded-xs bg-[#3D3D3D] px-2 py-1 text-white">UPI / GPay</span>
            <span className="rounded-xs bg-[#3D3D3D] px-2 py-1 text-white">Visa & Mastercard</span>
            <span className="rounded-xs bg-[#3D3D3D] px-2 py-1 text-white">Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
