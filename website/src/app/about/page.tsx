import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Heart, Leaf, CheckCircle2, ArrowRight, MapPin, PhoneCall, MessageCircle, Mail, Clock } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business-info';

export default function AboutPage() {
  return (
    <div className="w-full bg-white pb-16">
      {/* Hero */}
      <div className="border-b border-[#DADADA] bg-gradient-to-r from-[#FFF8E7] via-[#F8F9FA] to-[#E8F5E9] py-12">
        <div className="mx-auto max-w-[1012px] px-4 text-center">
          <span className="rounded-xs bg-[#208833] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            Our Brand Philosophy
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#212121]">
            Why {BUSINESS_INFO.brandName}?
          </h1>
          <p className="mt-3 text-sm text-[#575757] max-w-2xl mx-auto leading-relaxed">
            Children explore the world through movement, touch, and play. We believe their clothing should be gentle, breathable, and free from scratchy labels and stiff fabrics.
          </p>
        </div>
      </div>

      {/* 3 Pillars */}
      <div className="mx-auto max-w-[1012px] px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-md border border-[#DADADA] p-6 text-center hover:border-[#6FC341] transition-colors">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F5E9] text-[#208833]">
              <Leaf className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-[#212121] mb-2">Soft &amp; Breathable Fabrics</h3>
            <p className="text-xs text-[#575757] leading-relaxed">
              We craft our garments using soft Sinker, Interlock, and Pollyfil knits that feel gentle against delicate skin while keeping kids comfortable all day.
            </p>
          </div>

          <div className="rounded-md border border-[#DADADA] p-6 text-center hover:border-[#6FC341] transition-colors">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF3E0] text-[#FF7043]">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-[#212121] mb-2">Azo-Free Baby-Safe Dyes</h3>
            <p className="text-xs text-[#575757] leading-relaxed">
              All prints and pastel colors are dyed using certified non-toxic water-based organic pigments that will not trigger allergic reactions or skin rashes.
            </p>
          </div>

          <div className="rounded-md border border-[#DADADA] p-6 text-center hover:border-[#6FC341] transition-colors">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E1F5FE] text-[#146AFF]">
              <Heart className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-[#212121] mb-2">Engineered for Playtime</h3>
            <p className="text-xs text-[#575757] leading-relaxed">
              From tagless necks to soft covered elastics and double-stitched hems, every stitch is crafted to withstand endless playground adventures and machine washes.
            </p>
          </div>
        </div>

        {/* Story Section */}
        <div className="mt-12 rounded-lg border border-[#DADADA] bg-[#FAF8F5] p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7043]">
                FROM OUR WORKSHOP TO YOUR HOME
              </span>
              <h2 className="text-2xl font-bold text-[#212121] mt-1 mb-3">
                Crafted by Indian Artisans
              </h2>
              <p className="text-xs text-[#575757] leading-relaxed mb-4">
                {BUSINESS_INFO.brandName} by {BUSINESS_INFO.businessName} was born with a simple mission: crafting comfortable, breathable children&apos;s casuals free from scratchy tags and stiff fabrics.
              </p>
              <p className="text-xs text-[#575757] leading-relaxed mb-4">
                We partnered directly with heritage cotton textile mills in Tamil Nadu and Gujarat to weave breathable mulmul, single jersey knits, and durable cotton twills made specifically for tropical climates.
              </p>

              <div className="space-y-2 text-xs text-[#363636]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#208833]" />
                  <span>Proudly Made in India with ethical labor practices</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#208833]" />
                  <span>Plastic-free biodegradable cotton packaging</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#208833]" />
                  <span>7-Day doorstep exchange guarantee across 20,000+ PIN codes</span>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors"
                >
                  <span>Explore Our Collections</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative aspect-4/3 w-full rounded-md overflow-hidden border border-[#DADADA]">
              <Image
                src="https://zspwsphafzebfcwsgpko.supabase.co/storage/v1/object/public/product-images/products/1796655019678-tcq334.jpg"
                alt="Happy Kids in Cotton"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Contact & Business Information */}
        <div id="contact" className="mt-8 rounded-lg border border-[#DADADA] bg-white p-6 sm:p-8">
          <div className="mb-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#208833]">
              GET IN TOUCH
            </span>
            <h2 className="text-xl font-bold text-[#212121] mt-1">
              {BUSINESS_INFO.businessName} ({BUSINESS_INFO.brandName})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs text-[#575757]">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#FF7043] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#212121]">Address &amp; Location</p>
                <p className="mt-0.5">{BUSINESS_INFO.businessName}</p>
                <p>{BUSINESS_INFO.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <PhoneCall className="h-4 w-4 text-[#6FC341] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#212121]">Mobile &amp; Customer Care</p>
                <p className="mt-0.5">
                  Mobile:{' '}
                  <a href={BUSINESS_INFO.primaryPhoneHref} className="text-[#146AFF] hover:underline">
                    {BUSINESS_INFO.mobileNumbers[0]}
                  </a>
                  {' / '}
                  <a href={BUSINESS_INFO.secondaryPhoneHref} className="text-[#146AFF] hover:underline">
                    {BUSINESS_INFO.mobileNumbers[1]}
                  </a>
                </p>
                <p>Customer Care: {BUSINESS_INFO.customerCare}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="h-4 w-4 text-[#208833] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#212121]">WhatsApp &amp; Email</p>
                <p className="mt-0.5">
                  WhatsApp:{' '}
                  <a
                    href={BUSINESS_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#146AFF] hover:underline"
                  >
                    {BUSINESS_INFO.whatsappNumber}
                  </a>
                </p>
                <p className="flex items-center gap-1 mt-0.5">
                  <Mail className="h-3.5 w-3.5 text-[#FF7043] shrink-0" />
                  <a href={BUSINESS_INFO.emailHref} className="text-[#146AFF] hover:underline">
                    {BUSINESS_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:col-span-2 lg:col-span-3 border-t border-[#F0F0F0] pt-4">
              <Clock className="h-4 w-4 text-[#363636] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#212121]">Working Days / Hours: </span>
                <span>{BUSINESS_INFO.workingHours}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
