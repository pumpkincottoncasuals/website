'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types';

const MIN_SKELETON_MS = 450;

export function useStoreProductsState() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep empty state on fetch failure
      })
      .finally(() => {
        if (cancelled) return;
        const elapsed = Date.now() - startedAt;
        const remaining = Math.max(0, MIN_SKELETON_MS - elapsed);

        if (remaining === 0) {
          setIsLoading(false);
        } else {
          timer = setTimeout(() => {
            if (!cancelled) {
              setIsLoading(false);
            }
          }, remaining);
        }
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return { products, isLoading };
}

export function useStoreProducts() {
  const { products } = useStoreProductsState();
  return products;
}
