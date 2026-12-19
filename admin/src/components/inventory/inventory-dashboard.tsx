'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  ProductCategory,
  ProductListResponse,
  ProductRecord,
  ProductStatus,
} from '@/types/product';
import { ProductFormModal } from '@/components/inventory/product-form-modal';
import { parseSizes } from '@/lib/validation';
import {
  Plus,
  Search,
  Edit2,
  Archive,
  LogOut,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  CheckCircle2,
} from 'lucide-react';

interface InventoryDashboardProps {
  userEmail: string;
}

export function InventoryDashboard({ userEmail }: InventoryDashboardProps) {
  const router = useRouter();

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [outOfStockOnly, setOutOfStockOnly] = useState(false);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(
    null
  );
  const [archiveTarget, setArchiveTarget] = useState<ProductRecord | null>(
    null
  );
  const [archiving, setArchiving] = useState(false);

  // Inline stock & status busy tracking
  const [busySkus, setBusySkus] = useState<Record<string, boolean>>({});
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const reloadProducts = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '15');
        if (debouncedSearch) params.set('q', debouncedSearch);
        if (selectedCategory) params.set('category', selectedCategory);
        if (selectedStatus) params.set('status', selectedStatus);
        if (outOfStockOnly) params.set('out_of_stock', 'true');

        const res = await fetch(`/api/admin/products?${params.toString()}`);
        const data = await res.json();

        if (cancelled) return;

        if (!res.ok) {
          setError(data.error || 'Failed to load inventory');
          return;
        }

        const typed = data as ProductListResponse;
        setProducts(typed.products);
        setTotal(typed.total);
        setTotalPages(typed.totalPages);
      } catch {
        if (!cancelled) setError('Unable to reach inventory API.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, selectedCategory, selectedStatus, outOfStockOnly, refreshTick]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const updateInlineStock = async (product: ProductRecord, newQty: number) => {
    const clamped = Math.max(0, Math.floor(newQty));
    if (clamped === product.stock_quantity) return;

    setBusySkus((prev) => ({ ...prev, [product.sku]: true }));
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(product.sku)}/stock`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stock_quantity: clamped }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || 'Failed to update stock');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.sku === product.sku ? data.product : p))
      );
      setToast(`Updated stock for ${product.sku} to ${clamped}`);
    } catch {
      setToast('Network error updating stock');
    } finally {
      setBusySkus((prev) => ({ ...prev, [product.sku]: false }));
    }
  };

  const toggleStatus = async (product: ProductRecord) => {
    const nextStatus: ProductStatus =
      product.status === 'active' ? 'draft' : 'active';

    setBusySkus((prev) => ({ ...prev, [product.sku]: true }));
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(product.sku)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sku: product.sku,
            title: product.title,
            description: product.description,
            categories: product.categories,
            color: product.color,
            size: product.size,
            mrp: Number(product.mrp),
            selling_price: Number(product.selling_price),
            stock_quantity: product.stock_quantity,
            images: product.images,
            status: nextStatus,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || 'Failed to update status');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.sku === product.sku ? data.product : p))
      );
      setToast(`${product.sku} marked as ${nextStatus}`);
    } catch {
      setToast('Network error updating status');
    } finally {
      setBusySkus((prev) => ({ ...prev, [product.sku]: false }));
    }
  };

  const confirmArchive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(archiveTarget.sku)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || 'Failed to archive product');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.sku === archiveTarget.sku ? data.product : p))
      );
      setToast(`Archived ${archiveTarget.sku}`);
      setArchiveTarget(null);
    } catch {
      setToast('Network error archiving product');
    } finally {
      setArchiving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="PUMPKIN Logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 shrink-0 rounded-lg object-contain"
              />
              <div>
                <h1 className="text-base font-bold text-slate-900">
                  PUMPKIN
                </h1>
                <p className="text-xs text-slate-500">Shri Bhagwati Textiles • Admin Panel</p>
              </div>
            </div>

            <nav className="hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <Link
                href="/admin/inventory"
                className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-2xs"
              >
                Inventory
              </Link>
              <Link
                href="/admin/orders"
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Orders
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">
              {userEmail}
            </span>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Inventory Management
            </h2>
            <p className="text-sm text-slate-500">
              {total} {total === 1 ? 'SKU' : 'SKUs'} in catalog • Synced with
              Storefront
            </p>
          </div>

          <button
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6FC341] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5bb32f]"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title or SKU..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#6FC341] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value as ProductCategory | '');
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 capitalize focus:border-[#6FC341] focus:outline-none"
            >
              <option value="">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="capitalize">
                  {cat}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as ProductStatus | '');
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 capitalize focus:border-[#6FC341] focus:outline-none"
            >
              <option value="">All Statuses</option>
              {PRODUCT_STATUSES.map((st) => (
                <option key={st} value={st} className="capitalize">
                  {st}
                </option>
              ))}
            </select>

            {/* Out of Stock Toggle */}
            <button
              type="button"
              onClick={() => {
                setOutOfStockOnly((prev) => !prev);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                outOfStockOnly
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Out of Stock
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Inventory Table */}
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
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-500">
                      <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#6FC341]" />
                      Loading inventory...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-500">
                      No products match your current filters.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const isBusy = Boolean(busySkus[product.sku]);
                    const discountPct =
                      product.mrp > product.selling_price
                        ? Math.round(
                            ((product.mrp - product.selling_price) /
                              product.mrp) *
                              100
                          )
                        : 0;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        {/* Thumbnail + Title & SKU */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                            />
                            <div className="min-w-0">
                              <p className="max-w-xs truncate font-semibold text-slate-900">
                                {product.title}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                                  {product.sku}
                                </code>
                                <span>• Group {product.product_group_id}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Categories */}
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {product.categories.map((cat) => (
                              <span
                                key={cat}
                                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-700"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Color / Size */}
                        <td className="px-4 py-3 text-xs text-slate-700 capitalize">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="font-medium">{product.color}</span>
                            <span className="text-slate-300">/</span>
                            {parseSizes(product.size).map((sz) => (
                              <span
                                key={sz}
                                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-700"
                              >
                                {sz}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Price */}
                        <td className="px-4 py-3">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-bold text-slate-900">
                              ₹{product.selling_price}
                            </span>
                            {product.mrp > product.selling_price && (
                              <span className="text-xs text-slate-400 line-through">
                                ₹{product.mrp}
                              </span>
                            )}
                          </div>
                          {discountPct > 0 && (
                            <span className="text-[11px] font-semibold text-[#DD5808]">
                              {discountPct}% OFF
                            </span>
                          )}
                        </td>

                        {/* Inline Stock Control */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy || product.stock_quantity <= 0}
                              onClick={() =>
                                updateInlineStock(
                                  product,
                                  product.stock_quantity - 1
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              title="Decrease stock"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              disabled={isBusy}
                              defaultValue={product.stock_quantity}
                              key={`${product.sku}-${product.stock_quantity}`}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val) && val >= 0) {
                                  updateInlineStock(product, val);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur();
                                }
                              }}
                              className={`h-7 w-14 rounded border text-center text-xs font-semibold focus:border-[#6FC341] focus:outline-none ${
                                product.stock_quantity === 0
                                  ? 'border-red-300 bg-red-50 text-red-700'
                                  : 'border-slate-300 bg-white text-slate-900'
                              }`}
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                updateInlineStock(
                                  product,
                                  product.stock_quantity + 1
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              title="Increase stock"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>

                        {/* Status Toggle */}
                        <td className="px-4 py-3">
                          {product.status === 'archived' ? (
                            <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                              Archived
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => toggleStatus(product)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                                product.status === 'active'
                                  ? 'bg-emerald-100 text-[#208833] hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                              }`}
                              title="Click to toggle active / draft"
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  product.status === 'active'
                                    ? 'bg-[#208833]'
                                    : 'bg-amber-600'
                                }`}
                              />
                              <span className="capitalize">
                                {product.status}
                              </span>
                            </button>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(product);
                                setFormOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            {product.status !== 'archived' && (
                              <button
                                type="button"
                                onClick={() => setArchiveTarget(product)}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                              >
                                <Archive className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-100 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Modal */}
      {formOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          onSaved={(savedProducts, isNew) => {
            setFormOpen(false);
            setEditingProduct(null);
            const count = savedProducts.length;
            const groupLabel = savedProducts[0]?.product_group_id || 'product';
            setToast(
              isNew
                ? `Created ${count} variant(s) for group ${groupLabel}`
                : `Updated ${count} variant(s) for group ${groupLabel}`
            );
            reloadProducts();
          }}
        />
      )}

      {/* Archive Confirmation Modal */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Archive Product?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to remove{' '}
              <strong className="text-slate-900">{archiveTarget.title}</strong>{' '}
              (<code className="text-xs">{archiveTarget.sku}</code>)? This will
              set its status to <strong>archived</strong> and hide it from the
              public storefront while preserving historical order references.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={archiving}
                onClick={() => setArchiveTarget(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={archiving}
                onClick={confirmArchive}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {archiving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Archive Product</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#6FC341]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
