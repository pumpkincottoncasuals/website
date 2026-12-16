'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/store-context';

export function ContactForm() {
  const { showToast } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    orderId: '',
    topic: 'Order & Delivery',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      showToast('Please fill in your name, phone number, and message');
      return;
    }
    setSubmitted(true);
    showToast('Inquiry received! Our team will reach out shortly.');
  };

  if (submitted) {
    return (
      <div className="rounded-md border border-[#C8E6C9] bg-[#F1F8E9] p-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#208833] text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-[#212121]">Thank You for Reaching Out!</h3>
        <p className="mt-1.5 text-xs text-[#575757] max-w-md mx-auto">
          We have received your message regarding <strong className="text-[#212121]">{form.topic}</strong>. Our customer care team will respond within 1 business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm({
              name: '',
              phone: '',
              email: '',
              orderId: '',
              topic: 'Order & Delivery',
              message: '',
            });
          }}
          className="mt-4 rounded-xs bg-[#208833] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#196f29] transition-colors cursor-pointer"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#212121] mb-1">
            Full Name <span className="text-[#FC3B3B]">*</span>
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Priya Sharma"
            className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#212121] mb-1">
            Mobile Number <span className="text-[#FC3B3B]">*</span>
          </label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="+91 98765 43210"
            className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#212121] mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#212121] mb-1">
            Order ID (Optional)
          </label>
          <input
            type="text"
            value={form.orderId}
            onChange={(e) => setForm((prev) => ({ ...prev, orderId: e.target.value }))}
            placeholder="e.g., PUM-849201"
            className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#212121] mb-1">
          Topic
        </label>
        <select
          value={form.topic}
          onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
          className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
        >
          <option value="Order & Delivery">Order &amp; Delivery</option>
          <option value="Return, Exchange or Refund">Return, Exchange or Refund</option>
          <option value="Sizing & Fabric Inquiry">Sizing &amp; Fabric Inquiry</option>
          <option value="Wholesale / Bulk Orders">Wholesale / Bulk Orders</option>
          <option value="Payment & Billing">Payment &amp; Billing</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#212121] mb-1">
          Message <span className="text-[#FC3B3B]">*</span>
        </label>
        <textarea
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="Tell us how we can help..."
          className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#212121] outline-none focus:border-[#6FC341]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors cursor-pointer"
      >
        <Send className="h-3.5 w-3.5" />
        <span>Send Message</span>
      </button>
    </form>
  );
}

