'use client';

import React from 'react';
import { SkeletonTheme } from 'react-loading-skeleton';

export function SkeletonProvider({ children }: { children: React.ReactNode }) {
  return (
    <SkeletonTheme baseColor="#EFEFEF" highlightColor="#FAFAFA" borderRadius={4}>
      {children}
    </SkeletonTheme>
  );
}

