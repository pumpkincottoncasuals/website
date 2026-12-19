'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { User } from '@supabase/supabase-js';
import { Product, CartItem, WishlistItem, Coupon } from '@/types';
import { AVAILABLE_COUPONS } from '@/data/products';
import { createClient } from '@/lib/supabase/client';

interface LocationInfo {
  pincode: string;
  city: string;
  state: string;
  deliveryDays: string;
}

interface StoreContextType {
  user: User | null;
  isAuthLoading: boolean;
  signOut: () => Promise<void>;
  cart: CartItem[];
  wishlist: WishlistItem[];
  addToCart: (product: Product, size: string, color?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => boolean;
  isInWishlist: (productId: string) => boolean;
  
  // Location
  location: LocationInfo;
  setLocation: (loc: LocationInfo) => void;
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (open: boolean) => void;

  // Coupon
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Drawers & Modals
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isSizeGuideOpen: boolean;
  setIsSizeGuideOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  // Computed Totals
  cartCount: number;
  cartSubtotal: number;
  cartOriginalTotal: number;
  cartDiscount: number;
  couponDiscount: number;
  deliveryFee: number;
  totalPayable: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  isHydrated: boolean;
}

const DEFAULT_LOCATION: LocationInfo = {
  pincode: '400001',
  city: 'Mumbai',
  state: 'Maharashtra',
  deliveryDays: '2-3 Business Days',
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);
const emptySubscribe = () => () => {};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('pumkin_cart');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('pumkin_wishlist');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [location, setLocationState] = useState<LocationInfo>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('pumkin_location');
        return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
      } catch {
        return DEFAULT_LOCATION;
      }
    }
    return DEFAULT_LOCATION;
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('pumkin_coupon');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const syncedUserRef = useRef<string | null>(null);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Sync Supabase auth state & hydrate cart/wishlist from Supabase tables
  useEffect(() => {
    const supabase = createClient();

    const syncUserStore = async (activeUser: User | null) => {
      if (!activeUser) {
        syncedUserRef.current = null;
        return;
      }
      if (syncedUserRef.current === activeUser.id) return;
      syncedUserRef.current = activeUser.id;

      // Merge any guest cart items into Supabase cart_items
      const guestCart = (() => {
        try {
          const raw = localStorage.getItem('pumkin_cart');
          return raw ? (JSON.parse(raw) as CartItem[]) : [];
        } catch {
          return [];
        }
      })();

      if (guestCart.length > 0) {
        await supabase.from('cart_items').upsert(
          guestCart.map((item) => ({
            user_id: activeUser.id,
            product_id: item.product.id,
            product_sku: item.product.sku,
            selected_size: item.selectedSize,
            selected_color: item.selectedColor || item.product.colors[0]?.name || 'Standard',
            quantity: item.quantity,
            product_snapshot: item.product,
          })),
          { onConflict: 'user_id,product_id,selected_size,selected_color' }
        );
      }

      // Merge any guest wishlist items into Supabase wishlist_items
      const guestWishlist = (() => {
        try {
          const raw = localStorage.getItem('pumkin_wishlist');
          return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
        } catch {
          return [];
        }
      })();

      if (guestWishlist.length > 0) {
        await supabase.from('wishlist_items').upsert(
          guestWishlist.map((item) => ({
            user_id: activeUser.id,
            product_id: item.product.id,
            product_sku: item.product.sku,
            product_snapshot: item.product,
          })),
          { onConflict: 'user_id,product_id' }
        );
      }

      const [cartRes, wishlistRes] = await Promise.all([
        supabase
          .from('cart_items')
          .select('product_snapshot, selected_size, selected_color, quantity')
          .eq('user_id', activeUser.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('wishlist_items')
          .select('product_snapshot, added_at')
          .eq('user_id', activeUser.id)
          .order('added_at', { ascending: false }),
      ]);

      if (!cartRes.error && cartRes.data) {
        setCart(
          cartRes.data.map((row) => ({
            product: row.product_snapshot as Product,
            selectedSize: row.selected_size,
            selectedColor: row.selected_color || undefined,
            quantity: row.quantity,
          }))
        );
      }

      if (!wishlistRes.error && wishlistRes.data) {
        setWishlist(
          wishlistRes.data.map((row) => ({
            product: row.product_snapshot as Product,
            addedAt: row.added_at,
          }))
        );
      }
    };

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setIsAuthLoading(false);
      syncUserStore(data.user ?? null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setIsAuthLoading(false);
      syncUserStore(nextUser);
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    syncedUserRef.current = null;
    setUser(null);
    setCart([]);
    setWishlist([]);
    try {
      localStorage.removeItem('pumkin_cart');
      localStorage.removeItem('pumkin_wishlist');
    } catch (e) {
      console.error(e);
    }
    showToast('Signed out successfully');
  };

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pumkin_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('pumkin_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const setLocation = (loc: LocationInfo) => {
    setLocationState(loc);
    try {
      localStorage.setItem('pumkin_location', JSON.stringify(loc));
    } catch (e) {
      console.error(e);
    }
    showToast(`Delivery location updated to ${loc.city} (${loc.pincode})`);
  };

  const addToCart = (product: Product, size: string, color?: string, quantity: number = 1) => {
    const resolvedColor = color || product.colors[0]?.name || 'Standard';
    if (product.stockQuantity === 0 || !product.inStock) {
      showToast(`"${product.name.slice(0, 28)}..." (${resolvedColor} / ${size}) is Out of Stock`);
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.product.sku === product.sku &&
          item.selectedSize === size &&
          (item.selectedColor || '') === resolvedColor
      );

      let nextQty = quantity;
      let nextCart: CartItem[];

      if (existingIndex > -1) {
        const updated = [...prevCart];
        const maxStock =
          typeof product.stockQuantity === 'number' && product.stockQuantity > 0
            ? product.stockQuantity
            : Infinity;
        nextQty = Math.min(maxStock, updated[existingIndex].quantity + quantity);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: nextQty,
        };
        nextCart = updated;
      } else {
        nextCart = [
          ...prevCart,
          {
            product,
            selectedSize: size,
            selectedColor: resolvedColor,
            quantity,
          },
        ];
      }

      if (user) {
        const supabase = createClient();
        void supabase.from('cart_items').upsert(
          {
            user_id: user.id,
            product_id: product.id,
            product_sku: product.sku,
            selected_size: size,
            selected_color: resolvedColor,
            quantity: nextQty,
            product_snapshot: product,
          },
          { onConflict: 'user_id,product_id,selected_size,selected_color' }
        );
      }

      return nextCart;
    });

    showToast(`Added "${product.name.slice(0, 30)}..." (${resolvedColor} • ${size}) to bag!`);
  };

  const updateCartQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId && item.selectedSize === size
          ? { ...item, quantity }
          : item
      )
    );
    if (user) {
      const supabase = createClient();
      void supabase
        .from('cart_items')
        .update({ quantity, updated_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('selected_size', size);
    }
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product.id === productId && item.selectedSize === size)
      )
    );
    if (user) {
      const supabase = createClient();
      void supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('selected_size', size);
    }
    showToast('Item removed from your bag');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    if (user) {
      const supabase = createClient();
      void supabase.from('cart_items').delete().eq('user_id', user.id);
    }
    try {
      localStorage.removeItem('pumkin_cart');
      localStorage.removeItem('pumkin_coupon');
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWishlist = (product: Product): boolean => {
    const exists = wishlist.some((item) => item.product.id === product.id);
    if (exists) {
      setWishlist((prev) => prev.filter((item) => item.product.id !== product.id));
      if (user) {
        const supabase = createClient();
        void supabase
          .from('wishlist_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', product.id);
      }
      showToast('Removed from your Wishlist');
      return false;
    } else {
      const addedAt = new Date().toISOString();
      setWishlist((prev) => [
        ...prev,
        { product, addedAt },
      ]);
      if (user) {
        const supabase = createClient();
        void supabase.from('wishlist_items').upsert(
          {
            user_id: user.id,
            product_id: product.id,
            product_sku: product.sku,
            product_snapshot: product,
            added_at: addedAt,
          },
          { onConflict: 'user_id,product_id' }
        );
      }
      showToast('Saved to your Wishlist ❤️');
      return true;
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.product.id === productId);
  };

  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const found = AVAILABLE_COUPONS.find((c) => c.code === cleanCode);

    if (!found) {
      return { success: false, message: 'Invalid coupon code. Try FIRSTPUMPKIN or COTTON10' };
    }

    if (cartSubtotal < found.minOrderValue) {
      return {
        success: false,
        message: `Min order value of ₹${found.minOrderValue} required for this coupon`,
      };
    }

    setAppliedCoupon(found);
    try {
      localStorage.setItem('pumkin_coupon', JSON.stringify(found));
    } catch (e) {
      console.error(e);
    }
    showToast(`Coupon ${found.code} applied successfully!`);
    return { success: true, message: `Coupon ${found.code} applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    try {
      localStorage.removeItem('pumkin_coupon');
    } catch (e) {
      console.error(e);
    }
    showToast('Coupon removed');
  };

  // Calculations
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const cartOriginalTotal = cart.reduce(
    (total, item) => total + item.product.originalPrice * item.quantity,
    0
  );

  const cartDiscount = cartOriginalTotal - cartSubtotal;

  let couponDiscount = 0;
  if (appliedCoupon && cartSubtotal >= appliedCoupon.minOrderValue) {
    if (appliedCoupon.discountType === 'percentage') {
      couponDiscount = Math.round((cartSubtotal * appliedCoupon.discountValue) / 100);
    } else {
      couponDiscount = appliedCoupon.discountValue;
    }
  }

  // Free shipping above ₹499
  const deliveryFee = cartSubtotal > 499 || cartSubtotal === 0 ? 0 : 49;
  const totalPayable = Math.max(0, cartSubtotal - couponDiscount + deliveryFee);

  return (
    <StoreContext.Provider
      value={{
        user,
        isAuthLoading,
        signOut,
        cart,
        wishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        location,
        setLocation,
        isLocationModalOpen,
        setIsLocationModalOpen,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isSizeGuideOpen,
        setIsSizeGuideOpen,
        quickViewProduct,
        setQuickViewProduct,
        cartCount,
        cartSubtotal,
        cartOriginalTotal,
        cartDiscount,
        couponDiscount,
        deliveryFee,
        totalPayable,
        toastMessage,
        showToast,
        isHydrated,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
