'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useStore } from '@/context/store-context';
import { Lock, Mail, User as UserIcon, ArrowRight } from 'lucide-react';

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/profile';
  const callbackError = searchParams.get('error');
  const { user, showToast } = useStore();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    callbackError ? 'Authentication failed. Please try again.' : null
  );
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.replace(nextPath);
    }
  }, [user, nextPath, router]);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setIsGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setErrorMessage(error.message);
        setIsGoogleLoading(false);
      }
    } catch {
      setErrorMessage('Unable to start Google sign-in.');
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    const supabase = createClient();

    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (error) {
          setErrorMessage(error.message);
          setIsSubmitting(false);
          return;
        }
        setInfoMessage('Password reset link sent! Check your email inbox.');
        setIsSubmitting(false);
        return;
      }

      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMessage(error.message);
          setIsSubmitting(false);
          return;
        }
        showToast('Signed in successfully!');
        router.push(nextPath);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (error) {
          setErrorMessage(error.message);
          setIsSubmitting(false);
          return;
        }
        if (data.session) {
          showToast('Account created and signed in!');
          router.push(nextPath);
        } else {
          setInfoMessage('Account created! Please check your email to confirm.');
          setMode('signin');
          setIsSubmitting(false);
        }
      }
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] py-12">
      <div className="mx-auto max-w-[440px] px-4">
        <div className="rounded-md border border-[#DADADA] bg-white p-6 sm:p-8 shadow-xs">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#212121]">
              {mode === 'signin'
                ? 'Sign In to Your Account'
                : mode === 'signup'
                  ? 'Create Your Account'
                  : 'Reset Your Password'}
            </h1>
            <p className="mt-1 text-xs text-[#757575]">
              {mode === 'forgot'
                ? 'Enter your email and we will send you a password reset link.'
                : 'Sync your cart, wishlist, saved addresses, and order history.'}
            </p>
          </div>

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                className="flex w-full items-center justify-center gap-2.5 rounded-xs border border-[#DADADA] bg-white py-2.5 text-xs font-semibold text-[#212121] hover:bg-[#F8F8F8] transition-colors disabled:opacity-60"
              >
                <GoogleLogo />
                <span>{isGoogleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
              </button>

              <div className="relative my-5 flex items-center">
                <div className="grow border-t border-[#E0E0E0]" />
                <span className="mx-3 text-[11px] uppercase text-[#757575]">or</span>
                <div className="grow border-t border-[#E0E0E0]" />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xs bg-[#F5F5F5] p-1 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage(null);
                    setInfoMessage(null);
                  }}
                  className={`rounded-xs py-2 text-xs font-bold transition-colors ${
                    mode === 'signin'
                      ? 'bg-white text-[#212121] shadow-xs'
                      : 'text-[#757575] hover:text-[#212121]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage(null);
                    setInfoMessage(null);
                  }}
                  className={`rounded-xs py-2 text-xs font-bold transition-colors ${
                    mode === 'signup'
                      ? 'bg-white text-[#212121] shadow-xs'
                      : 'text-[#757575] hover:text-[#212121]'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </>
          )}

          {errorMessage && (
            <div className="mb-4 rounded-xs border border-[#FFCDD2] bg-[#FFEBEE] px-3 py-2 text-xs text-[#C62828]">
              {errorMessage}
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 rounded-xs border border-[#C8E6C9] bg-[#E8F5E9] px-3 py-2 text-xs text-[#2E7D32]">
              {infoMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold text-[#575757] mb-1">
                  Full Name *
                </label>
                <div className="flex items-center rounded-xs border border-[#DADADA] px-3 py-2 focus-within:border-[#146AFF]">
                  <UserIcon className="h-3.5 w-3.5 text-[#757575] mr-2 shrink-0" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full text-xs text-[#212121] outline-none bg-transparent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                Email Address *
              </label>
              <div className="flex items-center rounded-xs border border-[#DADADA] px-3 py-2 focus-within:border-[#146AFF]">
                <Mail className="h-3.5 w-3.5 text-[#757575] mr-2 shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full text-xs text-[#212121] outline-none bg-transparent"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-[#575757]">
                    Password *
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMessage(null);
                        setInfoMessage(null);
                      }}
                      className="text-[11px] font-semibold text-[#146AFF] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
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
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xs bg-[#6FC341] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5bb32f] transition-colors disabled:bg-[#9E9E9E]"
            >
              <span>
                {isSubmitting
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === 'forgot' && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage(null);
                  setInfoMessage(null);
                }}
                className="text-xs font-semibold text-[#146AFF] hover:underline"
              >
                ← Back to Sign In
              </button>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-[#F0F0F0] text-center text-[11px] text-[#757575]">
            <Link href="/shop" className="text-[#146AFF] font-semibold hover:underline">
              Continue shopping as guest →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-xs text-[#757575]">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
