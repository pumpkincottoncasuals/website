'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types';

export function useStoreProducts() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep empty state on fetch failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return products;
}
