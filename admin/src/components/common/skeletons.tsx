import React from 'react';

export function SkeletonBox({ className = '' }: { className?: string }) {
  return <div className={`admin-skeleton rounded ${className}`} aria-hidden="true" />;
}

export function InventoryTableRowsSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, idx) => (
        <tr key={idx} className="border-b border-slate-200 last:border-b-0">
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              <SkeletonBox className="h-12 w-10 shrink-0 rounded-md" />
              <div className="space-y-1.5 min-w-0">
                <SkeletonBox className="h-3.5 w-40" />
                <SkeletonBox className="h-3 w-24" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="flex flex-wrap gap-1">
              <SkeletonBox className="h-5 w-16 rounded-full" />
              <SkeletonBox className="h-5 w-14 rounded-full" />
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="space-y-1.5">
              <SkeletonBox className="h-3.5 w-20" />
              <SkeletonBox className="h-3 w-12" />
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="space-y-1.5">
              <SkeletonBox className="h-3.5 w-14" />
              <SkeletonBox className="h-3 w-10" />
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-1.5">
              <SkeletonBox className="h-7 w-7 rounded-md" />
              <SkeletonBox className="h-5 w-8" />
              <SkeletonBox className="h-7 w-7 rounded-md" />
            </div>
          </td>
          <td className="px-4 py-3">
            <SkeletonBox className="h-6 w-20 rounded-full" />
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center justify-end gap-1.5">
              <SkeletonBox className="h-7 w-14 rounded-md" />
              <SkeletonBox className="h-7 w-16 rounded-md" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

export function InventoryDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header skeleton */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-9 w-9 rounded-lg" />
            <div className="space-y-1.5">
              <SkeletonBox className="h-4 w-44" />
              <SkeletonBox className="h-3 w-36" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonBox className="h-8 w-20 rounded-lg" />
            <SkeletonBox className="h-8 w-20 rounded-lg" />
            <SkeletonBox className="h-8 w-28 rounded-lg" />
            <SkeletonBox className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Filter bar skeleton */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <SkeletonBox className="h-9 w-64 rounded-lg" />
            <SkeletonBox className="h-9 w-36 rounded-lg" />
            <SkeletonBox className="h-9 w-32 rounded-lg" />
            <SkeletonBox className="h-9 w-32 rounded-lg" />
          </div>
          <SkeletonBox className="h-4 w-24" />
        </div>

        {/* Table skeleton */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Categories</th>
                  <th className="px-4 py-3">Color / Size</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <InventoryTableRowsSkeleton rows={8} />
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export function OrdersListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-5">
              <div className="space-y-1">
                <SkeletonBox className="h-2.5 w-14" />
                <SkeletonBox className="h-4 w-28" />
              </div>
              <div className="space-y-1">
                <SkeletonBox className="h-2.5 w-12" />
                <SkeletonBox className="h-3.5 w-24" />
              </div>
              <div className="space-y-1">
                <SkeletonBox className="h-2.5 w-14" />
                <SkeletonBox className="h-3.5 w-20" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SkeletonBox className="h-8 w-32 rounded-lg" />
              <SkeletonBox className="h-8 w-32 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <div className="flex items-center gap-3 rounded-lg border border-slate-100 p-2.5">
                <SkeletonBox className="h-12 w-10 shrink-0 rounded-md" />
                <div className="flex-1 space-y-1.5">
                  <SkeletonBox className="h-3.5 w-48" />
                  <SkeletonBox className="h-3 w-32" />
                </div>
                <SkeletonBox className="h-4 w-14" />
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-slate-100 p-2.5">
                <SkeletonBox className="h-12 w-10 shrink-0 rounded-md" />
                <div className="flex-1 space-y-1.5">
                  <SkeletonBox className="h-3.5 w-40" />
                  <SkeletonBox className="h-3 w-28" />
                </div>
                <SkeletonBox className="h-4 w-14" />
              </div>
            </div>
            <div className="space-y-2 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <SkeletonBox className="h-3.5 w-24" />
              <SkeletonBox className="h-3 w-36" />
              <SkeletonBox className="h-3 w-44" />
              <SkeletonBox className="h-3 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrdersDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-9 w-9 rounded-lg" />
            <div className="space-y-1.5">
              <SkeletonBox className="h-4 w-36" />
              <SkeletonBox className="h-3 w-32" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonBox className="h-8 w-20 rounded-lg" />
            <SkeletonBox className="h-8 w-20 rounded-lg" />
            <SkeletonBox className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <SkeletonBox className="h-9 w-64 rounded-lg" />
            <SkeletonBox className="h-9 w-36 rounded-lg" />
            <SkeletonBox className="h-9 w-40 rounded-lg" />
          </div>
          <SkeletonBox className="h-4 w-20" />
        </div>
        <OrdersListSkeleton count={4} />
      </main>
    </div>
  );
}

export function AdminLoginSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
        <div className="flex flex-col items-center space-y-2">
          <SkeletonBox className="h-12 w-12 rounded-xl" />
          <SkeletonBox className="h-5 w-44" />
          <SkeletonBox className="h-3.5 w-56" />
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <SkeletonBox className="h-3.5 w-24" />
            <SkeletonBox className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <SkeletonBox className="h-3.5 w-20" />
            <SkeletonBox className="h-10 w-full rounded-lg" />
          </div>
          <SkeletonBox className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProductFormGroupSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center gap-2">
        <SkeletonBox className="h-4 w-4 rounded-full" />
        <SkeletonBox className="h-3.5 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SkeletonBox className="h-9 w-full rounded-lg" />
        <SkeletonBox className="h-9 w-full rounded-lg" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <SkeletonBox className="h-8 w-full rounded-lg" />
        <SkeletonBox className="h-8 w-full rounded-lg" />
        <SkeletonBox className="h-8 w-full rounded-lg" />
      </div>
    </div>
  );
}
