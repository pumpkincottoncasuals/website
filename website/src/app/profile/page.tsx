'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useStore } from '@/context/store-context';
import {
  User as UserIcon,
  MapPin,
  Package,
  Heart,
  ShoppingBag,
  LogOut,
  Save,
} from 'lucide-react';

interface ProfileForm {
  full_name: string;
  mobile: string;
  pincode: string;
  house_no: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  address_type: 'home' | 'work' | 'other';
}

const EMPTY_PROFILE: ProfileForm = {
  full_name: '',
  mobile: '',
  pincode: '',
  house_no: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  address_type: 'home',
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthLoading, signOut, cartCount, wishlist, showToast } = useStore();
  const [profile, setProfile] = useState<ProfileForm>(EMPTY_PROFILE);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      setIsLoadingProfile(false);
      return;
    }

    const supabase = createClient();
    supabase
      .from('profiles')
      .select('full_name, mobile, pincode, house_no, street, landmark, city, state, address_type')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && data) {
          setProfile({
            full_name: data.full_name || '',
            mobile: data.mobile || '',
            pincode: data.pincode || '',
            house_no: data.house_no || '',
            street: data.street || '',
            landmark: data.landmark || '',
            city: data.city || '',
            state: data.state || '',
            address_type: (data.address_type as ProfileForm['address_type']) || 'home',
          });
        }
        setIsLoadingProfile(false);
      });
  }, [user, isAuthLoading]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);

    const supabase = createClient();
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      ...profile,
      updated_at: new Date().toISOString(),
    });

    setIsSaving(false);
    if (error) {
      showToast(error.message || 'Failed to save profile');
      return;
    }
    showToast('Profile and default address saved!');
  };

  if (isAuthLoading || isLoadingProfile) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-12 text-center text-xs text-[#757575]">
        Loading your profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-[500px] flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F8E9] text-[#208833]">
          <UserIcon className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-[#212121]">Sign in to view your Profile</h1>
        <p className="mt-2 text-xs text-[#757575]">
          Save your delivery address, sync your bag and wishlist across devices, and view order history.
        </p>
        <Link
          href="/login?next=/profile"
          className="mt-5 rounded-xs bg-[#6FC341] px-6 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#5bb32f]"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAFAFA] py-8">
      <div className="mx-auto max-w-[1012px] px-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#212121]">My Profile</h1>
            <p className="text-xs text-[#757575]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push('/');
            }}
            className="flex items-center gap-1.5 rounded-xs border border-[#DADADA] bg-white px-3.5 py-2 text-xs font-semibold text-[#363636] hover:bg-[#F5F5F5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <Link
            href="/orders"
            className="flex items-center gap-3 rounded-md border border-[#DADADA] bg-white p-4 hover:border-[#6FC341] transition-colors"
          >
            <Package className="h-5 w-5 text-[#208833]" />
            <div>
              <p className="text-xs font-bold text-[#212121]">Order History</p>
              <p className="text-[11px] text-[#757575]">View past orders &amp; status</p>
            </div>
          </Link>
          <Link
            href="/wishlist"
            className="flex items-center gap-3 rounded-md border border-[#DADADA] bg-white p-4 hover:border-[#6FC341] transition-colors"
          >
            <Heart className="h-5 w-5 text-[#E53935]" />
            <div>
              <p className="text-xs font-bold text-[#212121]">My Wishlist ({wishlist.length})</p>
              <p className="text-[11px] text-[#757575]">Saved favourite styles</p>
            </div>
          </Link>
          <Link
            href="/cart"
            className="flex items-center gap-3 rounded-md border border-[#DADADA] bg-white p-4 hover:border-[#6FC341] transition-colors"
          >
            <ShoppingBag className="h-5 w-5 text-[#146AFF]" />
            <div>
              <p className="text-xs font-bold text-[#212121]">Shopping Bag ({cartCount})</p>
              <p className="text-[11px] text-[#757575]">Synced across your devices</p>
            </div>
          </Link>
        </div>

        {/* Profile & Default Address Form */}
        <form
          onSubmit={handleSave}
          className="rounded-md border border-[#DADADA] bg-white p-5 sm:p-6"
        >
          <h2 className="text-sm font-bold text-[#212121] flex items-center gap-2 mb-4 pb-2.5 border-b border-[#F5F5F5]">
            <MapPin className="h-4 w-4 text-[#208833]" />
            <span>Personal Info &amp; Default Delivery Address</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">Full Name</label>
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                placeholder="Priya Sharma"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">Mobile Number</label>
              <input
                type="tel"
                maxLength={10}
                value={profile.mobile}
                onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                placeholder="9876543210"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={profile.pincode}
                onChange={(e) => setProfile({ ...profile, pincode: e.target.value })}
                placeholder="400001"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">Address Type</label>
              <select
                value={profile.address_type}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    address_type: e.target.value as ProfileForm['address_type'],
                  })
                }
                className="w-full rounded-xs border border-[#DADADA] bg-white px-3 py-2 outline-none focus:border-[#146AFF]"
              >
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                Flat / House No / Building
              </label>
              <input
                type="text"
                value={profile.house_no}
                onChange={(e) => setProfile({ ...profile, house_no: e.target.value })}
                placeholder="Flat 402, Sunshine Heights"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                Street / Area / Locality
              </label>
              <input
                type="text"
                value={profile.street}
                onChange={(e) => setProfile({ ...profile, street: e.target.value })}
                placeholder="Bandra West, Linking Road"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">City</label>
              <input
                type="text"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                placeholder="Mumbai"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575757] mb-1">State</label>
              <input
                type="text"
                value={profile.state}
                onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                placeholder="Maharashtra"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#575757] mb-1">
                Landmark (Optional)
              </label>
              <input
                type="text"
                value={profile.landmark}
                onChange={(e) => setProfile({ ...profile, landmark: e.target.value })}
                placeholder="Near National College"
                className="w-full rounded-xs border border-[#DADADA] px-3 py-2 outline-none focus:border-[#146AFF]"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-xs bg-[#6FC341] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#5bb32f] disabled:bg-[#9E9E9E]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

