'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cookie } from 'lucide-react';
import { useStore } from '@/context/store-context';

interface ConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  savedAt?: string;
}

const STORAGE_KEY = 'pumpkin_cookie_consent_v1';

const DEFAULT_CONSENT: ConsentState = {
  essential: true,
  preferences: true,
  analytics: true,
  marketing: false,
};

export function CookiePreferencesPanel() {
  const { showToast } = useStore();
  const [consent, setConsent] = useState<ConsentState>(DEFAULT_CONSENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ConsentState>;
        setConsent({
          essential: true,
          preferences: parsed.preferences ?? true,
          analytics: parsed.analytics ?? true,
          marketing: parsed.marketing ?? false,
          savedAt: parsed.savedAt,
        });
      }
    } catch {
      // Ignore malformed storage values
    } finally {
      setLoaded(true);
    }
  }, []);

  const persistConsent = (next: ConsentState, message: string) => {
    const payload: ConsentState = {
      ...next,
      essential: true,
      savedAt: new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
    setConsent(payload);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
    showToast(message);
  };

  return (
    <div className="mb-8 rounded-md border border-[#DADADA] bg-[#FAF8F5] p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF3E0] text-[#FF7043]">
            <Cookie className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#212121]">
              Manage Your Consent Preferences
            </h2>
            <p className="text-[11px] text-[#575757]">
              Customize which optional cookies and local storage technologies you allow on this browser.
            </p>
          </div>
        </div>
        {loaded && consent.savedAt && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#208833]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Saved ({consent.savedAt})
          </span>
        )}
      </div>

      <div className="space-y-3">
        {/* Essential */}
        <div className="flex items-start justify-between gap-4 rounded-md border border-[#DADADA] bg-white p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#212121]">Strictly Necessary Cookies</span>
              <span className="rounded-xs bg-[#E8F5E9] px-2 py-0.5 text-[10px] font-bold text-[#208833]">
                Always Active
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#575757]">
              Required for shopping bag, wishlist, checkout security, and delivery PIN code selection. Cannot be disabled.
            </p>
          </div>
          <input
            type="checkbox"
            checked
            disabled
            aria-label="Strictly Necessary Cookies"
            className="mt-1 h-4 w-4 accent-[#208833] cursor-not-allowed"
          />
        </div>

        {/* Preferences */}
        <label className="flex items-start justify-between gap-4 rounded-md border border-[#DADADA] bg-white p-4 cursor-pointer hover:border-[#6FC341] transition-colors">
          <div>
            <span className="text-xs font-bold text-[#212121]">Functional &amp; Preference Storage</span>
            <p className="mt-1 text-[11px] text-[#575757]">
              Remembers your preferred delivery city, recently viewed outfits, and size-guide selections.
            </p>
          </div>
          <input
            type="checkbox"
            checked={consent.preferences}
            onChange={(e) => setConsent((prev) => ({ ...prev, preferences: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-[#208833]"
          />
        </label>

        {/* Analytics */}
        <label className="flex items-start justify-between gap-4 rounded-md border border-[#DADADA] bg-white p-4 cursor-pointer hover:border-[#6FC341] transition-colors">
          <div>
            <span className="text-xs font-bold text-[#212121]">Analytics &amp; Performance (Microsoft Clarity)</span>
            <p className="mt-1 text-[11px] text-[#575757]">
              Helps us understand page load speed, navigation patterns, and sizing-page usability using anonymized metrics.
            </p>
          </div>
          <input
            type="checkbox"
            checked={consent.analytics}
            onChange={(e) => setConsent((prev) => ({ ...prev, analytics: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-[#208833]"
          />
        </label>

        {/* Marketing */}
        <label className="flex items-start justify-between gap-4 rounded-md border border-[#DADADA] bg-white p-4 cursor-pointer hover:border-[#6FC341] transition-colors">
          <div>
            <span className="text-xs font-bold text-[#212121]">Promotional &amp; Seasonal Offers</span>
            <p className="mt-1 text-[11px] text-[#575757]">
              Allows us to tailor seasonal cotton collection highlights and festive discount banners.
            </p>
          </div>
          <input
            type="checkbox"
            checked={consent.marketing}
            onChange={(e) => setConsent((prev) => ({ ...prev, marketing: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-[#208833]"
          />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => persistConsent(consent, 'Cookie preferences saved')}
          className="rounded-xs bg-[#208833] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#196f29] transition-colors cursor-pointer"
        >
          Save Preferences
        </button>
        <button
          type="button"
          onClick={() =>
            persistConsent(
              { essential: true, preferences: true, analytics: true, marketing: true },
              'All cookies accepted'
            )
          }
          className="rounded-xs border border-[#DADADA] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#212121] hover:border-[#6FC341] transition-colors cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() =>
            persistConsent(
              { essential: true, preferences: false, analytics: false, marketing: false },
              'Only essential cookies enabled'
            )
          }
          className="rounded-xs border border-[#DADADA] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#575757] hover:text-[#212121] transition-colors cursor-pointer"
        >
          Reject Optional
        </button>
      </div>
    </div>
  );
}

