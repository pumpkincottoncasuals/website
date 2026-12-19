'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useStore } from '@/context/store-context';
import { Lock, ArrowRight } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { showToast } = useStore();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        setIsSubmitting(false);
        return;
      }

      showToast('Password updated successfully!');
      router.push('/profile');
    } catch {
      setErrorMessage('Unable to update password. Please request a new reset link.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] py-12">
      <div className="mx-auto max-w-[440px] px-4">
        <div className="rounded-md border border-[#DADADA] bg-white p-6 sm:p-8 shadow-xs">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#212121]">Set New Password</h1>
            <p className="mt-1 text-xs text-[#757575]">
              Enter a new password for your Pumpkin account.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 rounded-xs border border-[#FFCDD2] bg-[#FFEBEE] px-3 py-2 text-xs text-[#C62828]">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                New Password *
              </label>
              <div className="flex items-center rounded-xs border border-[#DADADA] px-3 py-2 focus-within:border-[#146AFF]">
                <Lock className="h-3.5 w-3.5 text-[#757575] mr-2 shrink-0" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full text-xs text-[#212121] outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                Confirm New Password *
              </label>
              <div className="flex items-center rounded-xs border border-[#DADADA] px-3 py-2 focus-within:border-[#146AFF]">
                <Lock className="h-3.5 w-3.5 text-[#757575] mr-2 shrink-0" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full text-xs text-[#212121] outline-none bg-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xs bg-[#6FC341] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors disabled:bg-[#9E9E9E]"
            >
              <span>{isSubmitting ? 'Updating...' : 'Update Password'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#F0F0F0] text-center text-[11px] text-[#757575]">
            <Link href="/login" className="text-[#146AFF] font-semibold hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

