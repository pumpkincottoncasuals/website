'use client';

import { useEffect, useState } from 'react';
import { MOCK_PRODUCTS } from '@/data/products';
import { Product } from '@/types';

export function useStoreProducts() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          !cancelled &&
          data &&
          Array.isArray(data.products) &&
          data.products.length > 0
        ) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep MOCK_PRODUCTS fallback
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return products;
}

