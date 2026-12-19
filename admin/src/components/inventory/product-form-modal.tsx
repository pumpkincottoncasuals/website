'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  ProductCategory,
  ProductRecord,
  ProductStatus,
} from '@/types/product';
import {
  SKU_REGEX,
  buildVariantSku,
  parseSizes,
  sanitizeSkuSegment,
} from '@/lib/validation';
import {
  X,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  Loader2,
  AlertCircle,
  RefreshCw,
  Layers,
} from 'lucide-react';

interface ProductFormModalProps {
  product: ProductRecord | null;
  onClose: () => void;
  onSaved: (savedProducts: ProductRecord[], isNew: boolean) => void;
}

interface VariantDraft {
  key: string;
  id?: string;
  sku: string;
  color: string;
  size: string;
  stock_quantity: string;
  priceOverride: string;
}

function variantKey(color: string, size: string): string {
  return `${color.trim().toLowerCase()}::${size.trim().toLowerCase()}`;
}

function parseChipTokens(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const val = part.trim().toLowerCase();
    if (val && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

export function ProductFormModal({
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(product);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const colorFileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Parent Product Fields
  const [title, setTitle] = useState(product?.title ?? '');
  const [styleCode, setStyleCode] = useState(product?.product_group_id ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [categories, setCategories] = useState<ProductCategory[]>(
    product?.categories ?? ['summer']
  );
  const [mrp, setMrp] = useState(product ? String(product.mrp) : '');
  const [sellingPrice, setSellingPrice] = useState(
    product ? String(product.selling_price) : ''
  );
  const [status, setStatus] = useState<ProductStatus>(
    product?.status ?? 'active'
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Colors & Sizes Chip Inputs
  const [colors, setColors] = useState<string[]>(() =>
    product?.color ? [product.color.trim().toLowerCase()] : []
  );
  const [colorInput, setColorInput] = useState('');
  const [sizes, setSizes] = useState<string[]>(() =>
    product?.size ? parseSizes(product.size) : []
  );
  const [sizeInput, setSizeInput] = useState('');

  // Variant Matrix & Color-linked Images
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (!product) return [];
    const initialSizes = parseSizes(product.size);
    const c = product.color.trim().toLowerCase();
    return initialSizes.map((s) => ({
      key: variantKey(c, s),
      id: initialSizes.length === 1 ? product.id : undefined,
      sku:
        initialSizes.length === 1
          ? product.sku
          : buildVariantSku(product.product_group_id, c, s),
      color: c,
      size: s,
      stock_quantity: String(product.stock_quantity),
      priceOverride: '',
    }));
  });
  const [colorImages, setColorImages] = useState<Record<string, string[]>>({});
  const [excludedKeys, setExcludedKeys] = useState<Set<string>>(new Set());

  // Bulk Edit Controls
  const [bulkStock, setBulkStock] = useState('');
  const [bulkPrice, setBulkPrice] = useState('');

  // UI State
  const [loadingGroup, setLoadingGroup] = useState(isEditing);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingColor, setUploadingColor] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const normalizedStyleCode = sanitizeSkuSegment(styleCode);

  // Load all sibling variants in the parent group when editing
  useEffect(() => {
    if (!product) return;
    let cancelled = false;

    async function loadGroupVariants() {
      try {
        const res = await fetch(
          `/api/admin/products?group_id=${encodeURIComponent(
            product!.product_group_id
          )}&limit=100`
        );
        const data = await res.json();
        if (cancelled || !res.ok || !Array.isArray(data.products)) return;

        const groupRows = data.products as ProductRecord[];
        if (groupRows.length === 0) return;

        const nextColors: string[] = [];
        const seenColors = new Set<string>();
        const nextSizes: string[] = [];
        const seenSizes = new Set<string>();
        const nextColorImages: Record<string, string[]> = {};
        const nextVariants: VariantDraft[] = [];

        const basePrice = Number(product!.selling_price);

        for (const row of groupRows) {
          const c = row.color.trim().toLowerCase();
          if (c && !seenColors.has(c)) {
            seenColors.add(c);
            nextColors.push(c);
            if (row.images?.length) {
              nextColorImages[c] = row.images;
            }
          }

          const rowSizes = parseSizes(row.size);
          for (const s of rowSizes) {
            if (!seenSizes.has(s)) {
              seenSizes.add(s);
              nextSizes.push(s);
            }
            nextVariants.push({
              key: variantKey(c, s),
              id: rowSizes.length === 1 ? row.id : undefined,
              sku:
                rowSizes.length === 1
                  ? row.sku
                  : buildVariantSku(row.product_group_id, c, s),
              color: c,
              size: s,
              stock_quantity: String(row.stock_quantity),
              priceOverride:
                Number(row.selling_price) !== basePrice
                  ? String(row.selling_price)
                  : '',
            });
          }
        }

        setColors(nextColors);
        setSizes(nextSizes);
        setColorImages(nextColorImages);
        setVariants(nextVariants);
        setExcludedKeys(new Set());
      } finally {
        if (!cancelled) setLoadingGroup(false);
      }
    }

    loadGroupVariants();
    return () => {
      cancelled = true;
    };
  }, [product]);

  // Synchronize Color x Size matrix whenever colors, sizes, or excludedKeys change
  const syncMatrix = (
    nextColors: string[],
    nextSizes: string[],
    nextExcluded: Set<string> = excludedKeys,
    nextStyle: string = normalizedStyleCode
  ) => {
    setVariants((prev) => {
      const existingByKey = new Map(prev.map((v) => [v.key, v]));
      const rebuilt: VariantDraft[] = [];

      for (const c of nextColors) {
        for (const s of nextSizes) {
          const key = variantKey(c, s);
          if (nextExcluded.has(key)) continue;

          const existing = existingByKey.get(key);
          if (existing) {
            rebuilt.push(existing);
          } else {
            rebuilt.push({
              key,
              sku: buildVariantSku(nextStyle || 'style', c, s),
              color: c,
              size: s,
              stock_quantity: '0',
              priceOverride: '',
            });
          }
        }
      }
      return rebuilt;
    });
  };

  const totalCombinations = colors.length * sizes.length;
  const missingCombinationsCount = Math.max(0, totalCombinations - variants.length);
  const totalVariantStock = useMemo(
    () =>
      variants.reduce((sum, v) => {
        const n = Number(v.stock_quantity);
        return sum + (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
      }, 0),
    [variants]
  );

  const toggleCategory = (cat: ProductCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const commitColorInput = (raw?: string): string[] => {
    const incoming = parseChipTokens(raw ?? colorInput);
    if (incoming.length === 0) {
      setColorInput('');
      return colors;
    }
    const merged = parseChipTokens([...colors, ...incoming].join(','));
    setColors(merged);
    setColorInput('');
    setErrors((prev) => {
      const next = { ...prev };
      delete next.colors;
      delete next.variants;
      return next;
    });
    syncMatrix(merged, sizes);
    return merged;
  };

  const removeColor = (target: string) => {
    const next = colors.filter((c) => c !== target);
    setColors(next);
    syncMatrix(next, sizes);
  };

  const commitSizeInput = (raw?: string): string[] => {
    const incoming = parseChipTokens(raw ?? sizeInput);
    if (incoming.length === 0) {
      setSizeInput('');
      return sizes;
    }
    const merged = parseChipTokens([...sizes, ...incoming].join(','));
    setSizes(merged);
    setSizeInput('');
    setErrors((prev) => {
      const next = { ...prev };
      delete next.sizes;
      delete next.variants;
      return next;
    });
    syncMatrix(colors, merged);
    return merged;
  };

  const removeSize = (target: string) => {
    const next = sizes.filter((s) => s !== target);
    setSizes(next);
    syncMatrix(colors, next);
  };

  const regenerateAllSkus = () => {
    const prefix = normalizedStyleCode || 'style';
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        sku: buildVariantSku(prefix, v.color, v.size),
      }))
    );
  };

  const applyBulkStock = () => {
    const qty = Number(bulkStock);
    if (!Number.isInteger(qty) || qty < 0) return;
    setVariants((prev) =>
      prev.map((v) => ({ ...v, stock_quantity: String(qty) }))
    );
  };

  const applyBulkPrice = () => {
    if (!bulkPrice.trim()) {
      setVariants((prev) => prev.map((v) => ({ ...v, priceOverride: '' })));
      return;
    }
    const p = Number(bulkPrice);
    if (!Number.isFinite(p) || p <= 0) return;
    setVariants((prev) =>
      prev.map((v) => ({ ...v, priceOverride: String(p) }))
    );
  };

  const updateVariantField = (
    key: string,
    field: 'sku' | 'stock_quantity' | 'priceOverride',
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((v) => (v.key === key ? { ...v, [field]: value } : v))
    );
  };

  const removeVariantRow = (key: string) => {
    const nextExcluded = new Set(excludedKeys);
    nextExcluded.add(key);
    setExcludedKeys(nextExcluded);
    setVariants((prev) => prev.filter((v) => v.key !== key));
  };

  const restoreAllCombinations = () => {
    const empty = new Set<string>();
    setExcludedKeys(empty);
    syncMatrix(colors, sizes, empty);
  };

  const uploadFiles = async (files: FileList | File[], targetColor?: string) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    if (targetColor) {
      setUploadingColor(targetColor);
    } else {
      setUploading(true);
    }
    setServerError(null);

    try {
      const formData = new FormData();
      fileArray.forEach((file) => formData.append('files', file));

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to upload images');
        return;
      }

      const uploadedUrls: string[] = data.urls || [];
      if (targetColor) {
        setColorImages((prev) => ({
          ...prev,
          [targetColor]: [...(prev[targetColor] || []), ...uploadedUrls],
        }));
      } else {
        setImages((prev) => [...prev, ...uploadedUrls]);
        setErrors((prev) => {
          const next = { ...prev };
          delete next.images;
          return next;
        });
      }
    } catch {
      setServerError('Image upload failed. Check your connection.');
    } finally {
      setUploading(false);
      setUploadingColor(null);
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setImageUrlInput('');
    setErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateClient = (
    effectiveColors: string[],
    effectiveSizes: string[],
    effectiveVariants: VariantDraft[]
  ): boolean => {
    const nextErrors: Record<string, string> = {};

    if (title.trim().length < 2) {
      nextErrors.title = 'Title is required (min 2 characters).';
    }
    if (!normalizedStyleCode || !SKU_REGEX.test(normalizedStyleCode)) {
      nextErrors.styleCode =
        'Style code must use lowercase letters, numbers, and hyphens (e.g., 1042 or pcc-romper).';
    }
    if (description.trim().length < 5) {
      nextErrors.description = 'Description is required (min 5 characters).';
    }
    if (categories.length === 0) {
      nextErrors.categories = 'Select at least one category.';
    }
    if (effectiveColors.length === 0) {
      nextErrors.colors = 'Add at least one color.';
    }
    if (effectiveSizes.length === 0) {
      nextErrors.sizes = 'Add at least one size.';
    }

    const mrpNum = Number(mrp);
    const sellingNum = Number(sellingPrice);
    if (!Number.isFinite(mrpNum) || mrpNum <= 0) {
      nextErrors.mrp = 'MRP must be greater than 0.';
    }
    if (!Number.isFinite(sellingNum) || sellingNum <= 0) {
      nextErrors.selling_price = 'Base selling price must be greater than 0.';
    } else if (Number.isFinite(mrpNum) && sellingNum > mrpNum) {
      nextErrors.selling_price = 'Base selling price cannot exceed MRP.';
    }
    if (images.length === 0) {
      nextErrors.images = 'Upload or add at least one parent product image.';
    }

    if (effectiveVariants.length === 0) {
      nextErrors.variants =
        'At least one Color × Size variant is required in the matrix.';
    } else {
      const seenSkus = new Set<string>();
      for (const v of effectiveVariants) {
        const cleanSku = v.sku.trim().toLowerCase();
        if (!cleanSku || !SKU_REGEX.test(cleanSku)) {
          nextErrors.variants = `Invalid SKU "${v.sku}". Use lowercase letters, numbers, and hyphens.`;
          break;
        }
        if (seenSkus.has(cleanSku)) {
          nextErrors.variants = `Duplicate SKU "${cleanSku}" found in variant matrix.`;
          break;
        }
        seenSkus.add(cleanSku);

        const stockNum = Number(v.stock_quantity);
        if (!Number.isInteger(stockNum) || stockNum < 0) {
          nextErrors.variants = `Stock for "${cleanSku}" must be a whole number >= 0.`;
          break;
        }
        if (v.priceOverride.trim()) {
          const overrideNum = Number(v.priceOverride);
          if (!Number.isFinite(overrideNum) || overrideNum <= 0) {
            nextErrors.variants = `Price override for "${cleanSku}" must be greater than 0.`;
            break;
          }
          if (Number.isFinite(mrpNum) && overrideNum > mrpNum) {
            nextErrors.variants = `Price for "${cleanSku}" (₹${overrideNum}) cannot exceed MRP (₹${mrpNum}).`;
            break;
          }
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const effectiveColors = colorInput.trim() ? commitColorInput() : colors;
    const effectiveSizes = sizeInput.trim() ? commitSizeInput() : sizes;

    // Build latest matrix synchronously if pending chip inputs were committed
    const existingByKey = new Map(variants.map((v) => [v.key, v]));
    const effectiveVariants: VariantDraft[] = [];
    for (const c of effectiveColors) {
      for (const s of effectiveSizes) {
        const key = variantKey(c, s);
        if (excludedKeys.has(key)) continue;
        const existing = existingByKey.get(key);
        if (existing) {
          effectiveVariants.push(existing);
        } else {
          effectiveVariants.push({
            key,
            sku: buildVariantSku(normalizedStyleCode || 'style', c, s),
            color: c,
            size: s,
            stock_quantity: '0',
            priceOverride: '',
          });
        }
      }
    }

    if (!validateClient(effectiveColors, effectiveSizes, effectiveVariants)) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        product_group_id: normalizedStyleCode,
        title: title.trim(),
        description: description.trim(),
        categories,
        mrp: Number(mrp),
        selling_price: Number(sellingPrice),
        images,
        status,
        variants: effectiveVariants.map((v) => ({
          id: v.id,
          sku: v.sku.trim().toLowerCase(),
          color: v.color.trim().toLowerCase(),
          size: v.size.trim().toLowerCase(),
          stock_quantity: Number(v.stock_quantity),
          selling_price: v.priceOverride.trim()
            ? Number(v.priceOverride)
            : null,
          images:
            colorImages[v.color] && colorImages[v.color].length > 0
              ? colorImages[v.color]
              : images,
        })),
      };

      const res = await fetch('/api/admin/products/batch', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Failed to save product variants');
        setSubmitting(false);
        return;
      }

      onSaved(data.products || [], !isEditing);
    } catch {
      setServerError('Network error while saving product variants.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing
                ? `Edit Parent Product (${product?.product_group_id})`
                : 'Add New Parent Product & Variants'}
            </h2>
            <p className="text-xs text-slate-500">
              Configure parent details, select Colors &amp; Sizes, and manage each Color × Size SKU &amp; stock.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {serverError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {loadingGroup && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-[#6FC341]" />
                <span>Loading all Color × Size variants for this product...</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="admin-skeleton h-9 w-full rounded-lg" />
                <div className="admin-skeleton h-9 w-full rounded-lg" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="admin-skeleton h-8 w-full rounded-lg" />
                <div className="admin-skeleton h-8 w-full rounded-lg" />
                <div className="admin-skeleton h-8 w-full rounded-lg" />
              </div>
            </div>
          )}

          {/* Parent Product Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Parent Product Details
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Pure Cotton Summer Romper"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none ${
                    errors.title
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#6FC341]'
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Style / Parent Code *
                </label>
                <input
                  type="text"
                  value={styleCode}
                  onChange={(e) => setStyleCode(e.target.value)}
                  placeholder="1042"
                  disabled={isEditing}
                  className={`w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm lowercase focus:outline-none disabled:bg-slate-100 disabled:text-slate-500 ${
                    errors.styleCode
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#6FC341]'
                  }`}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Variant SKUs auto-prefix with{' '}
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                    {normalizedStyleCode || '{style}'}-{'{color}'}-{'{size}'}
                  </code>
                </p>
                {errors.styleCode && (
                  <p className="mt-1 text-xs text-red-600">{errors.styleCode}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Description (fabric, details &amp; care) *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="100% combed organic cotton, gentle machine wash..."
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none ${
                  errors.description
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-[#6FC341]'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Categories *
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const checked = categories.includes(cat);
                    return (
                      <label
                        key={cat}
                        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                          checked
                            ? 'border-[#6FC341] bg-emerald-50 text-[#208833]'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat)}
                          className="accent-[#6FC341]"
                        />
                        {cat}
                      </label>
                    );
                  })}
                </div>
                {errors.categories && (
                  <p className="mt-1 text-xs text-red-600">{errors.categories}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  MRP (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  placeholder="999"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none ${
                    errors.mrp
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#6FC341]'
                  }`}
                />
                {errors.mrp && (
                  <p className="mt-1 text-xs text-red-600">{errors.mrp}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Base Price (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="599"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none ${
                    errors.selling_price
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#6FC341]'
                  }`}
                />
                {errors.selling_price && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.selling_price}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Status *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize focus:border-[#6FC341] focus:outline-none"
                >
                  {PRODUCT_STATUSES.map((s) => (
                    <option key={s} value={s} className="capitalize">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Colors & Sizes Selection */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Colors &amp; Sizes Matrix ({colors.length} colors × {sizes.length} sizes = {variants.length} variants)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                <Layers className="h-3 w-3" />
                Total Stock: {totalVariantStock}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Colors Chip Input */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Colors *
                </label>
                <div
                  className={`flex min-h-[40px] flex-wrap items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                    errors.colors
                      ? 'border-red-400 focus-within:border-red-500'
                      : 'border-slate-300 focus-within:border-[#6FC341]'
                  }`}
                >
                  {colors.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-800"
                    >
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() => removeColor(c)}
                        className="rounded-full p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                        aria-label={`Remove color ${c}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={colorInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.includes(',')) {
                        commitColorInput(val);
                      } else {
                        setColorInput(val);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitColorInput();
                      } else if (
                        e.key === 'Backspace' &&
                        colorInput === '' &&
                        colors.length > 0
                      ) {
                        removeColor(colors[colors.length - 1]);
                      }
                    }}
                    onBlur={() => {
                      if (colorInput.trim()) commitColorInput();
                    }}
                    placeholder={
                      colors.length === 0
                        ? 'Type color (e.g. blue) & press Enter'
                        : 'Next color...'
                    }
                    className="min-w-[90px] flex-1 bg-transparent text-sm lowercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                {errors.colors && (
                  <p className="mt-1 text-xs text-red-600">{errors.colors}</p>
                )}
              </div>

              {/* Sizes Chip Input */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sizes / Ages *
                </label>
                <div
                  className={`flex min-h-[40px] flex-wrap items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                    errors.sizes
                      ? 'border-red-400 focus-within:border-red-500'
                      : 'border-slate-300 focus-within:border-[#6FC341]'
                  }`}
                >
                  {sizes.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full border border-[#6FC341]/40 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#208833]"
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => removeSize(s)}
                        className="rounded-full p-0.5 text-[#208833]/80 hover:bg-[#6FC341]/20 hover:text-[#165e24]"
                        aria-label={`Remove size ${s}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={sizeInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.includes(',')) {
                        commitSizeInput(val);
                      } else {
                        setSizeInput(val);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitSizeInput();
                      } else if (
                        e.key === 'Backspace' &&
                        sizeInput === '' &&
                        sizes.length > 0
                      ) {
                        removeSize(sizes[sizes.length - 1]);
                      }
                    }}
                    onBlur={() => {
                      if (sizeInput.trim()) commitSizeInput();
                    }}
                    placeholder={
                      sizes.length === 0
                        ? 'Type size (e.g. 6-12m) & press Enter'
                        : 'Next size...'
                    }
                    className="min-w-[90px] flex-1 bg-transparent text-sm lowercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                {errors.sizes && (
                  <p className="mt-1 text-xs text-red-600">{errors.sizes}</p>
                )}
              </div>
            </div>

            {/* Bulk Edit Toolbar */}
            {variants.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={bulkStock}
                      onChange={(e) => setBulkStock(e.target.value)}
                      placeholder="Stock"
                      className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs focus:border-[#6FC341] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyBulkStock}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Set All Stock
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={bulkPrice}
                      onChange={(e) => setBulkPrice(e.target.value)}
                      placeholder="Price ₹"
                      className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-xs focus:border-[#6FC341] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyBulkPrice}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Set All Price
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {missingCombinationsCount > 0 && (
                    <button
                      type="button"
                      onClick={restoreAllCombinations}
                      className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Restore Missing ({missingCombinationsCount})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={regenerateAllSkus}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Regenerate SKUs
                  </button>
                </div>
              </div>
            )}

            {errors.variants && (
              <p className="text-xs text-red-600">{errors.variants}</p>
            )}

            {/* Variant Matrix Table */}
            {variants.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-3 py-2">Color</th>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2">Unique SKU *</th>
                      <th className="px-3 py-2">Stock Qty *</th>
                      <th className="px-3 py-2">Price Override (₹)</th>
                      <th className="px-3 py-2 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {variants.map((v) => {
                      const thumb = colorImages[v.color]?.[0] || images[0];
                      return (
                        <tr key={v.key} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2 capitalize font-medium text-slate-800">
                            <div className="flex items-center gap-2">
                              {thumb && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={thumb}
                                  alt={v.color}
                                  className="h-6 w-6 rounded border border-slate-200 object-cover"
                                />
                              )}
                              <span>{v.color}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#208833]">
                              {v.size}
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={v.sku}
                              onChange={(e) =>
                                updateVariantField(v.key, 'sku', e.target.value)
                              }
                              className="w-full min-w-[170px] rounded border border-slate-300 px-2 py-1 font-mono text-xs lowercase focus:border-[#6FC341] focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={v.stock_quantity}
                              onChange={(e) =>
                                updateVariantField(
                                  v.key,
                                  'stock_quantity',
                                  e.target.value
                                )
                              }
                              className="w-24 rounded border border-slate-300 px-2 py-1 text-xs focus:border-[#6FC341] focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={v.priceOverride}
                              onChange={(e) =>
                                updateVariantField(
                                  v.key,
                                  'priceOverride',
                                  e.target.value
                                )
                              }
                              placeholder={
                                sellingPrice ? `Base (₹${sellingPrice})` : 'Base price'
                              }
                              className="w-32 rounded border border-slate-300 px-2 py-1 text-xs focus:border-[#6FC341] focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeVariantRow(v.key)}
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Remove this variant"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 py-5 text-center text-xs text-slate-500">
                Add at least one Color and one Size above to auto-generate the Color × Size variant matrix.
              </p>
            )}
          </div>

          {/* Parent & Color-Linked Images */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              3. Parent Images &amp; Color-Linked Images
            </h3>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Default Parent Images * (Index 0 = Primary Thumbnail)
              </label>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files?.length) {
                    uploadFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
                  isDragging
                    ? 'border-[#6FC341] bg-emerald-50/50'
                    : 'border-slate-300 bg-slate-50 hover:border-slate-400'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      uploadFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
                {uploading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Loader2 className="h-4 w-4 animate-spin text-[#6FC341]" />
                    <span>Uploading to Supabase Storage...</span>
                  </div>
                ) : (
                  <>
                    <Upload className="mb-1 h-5 w-5 text-slate-400" />
                    <p className="text-xs font-medium text-slate-700">
                      Drag &amp; drop parent images here, or click to browse
                    </p>
                  </>
                )}
              </div>

              <div className="mt-2.5 flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste an image URL (https://...)"
                    className="w-full rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-[#6FC341] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Add URL
                </button>
              </div>

              {errors.images && (
                <p className="mt-1 text-xs text-red-600">{errors.images}</p>
              )}

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {images.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Product preview ${idx + 1}`}
                        className="h-20 w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded bg-[#208833] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          Primary
                        </span>
                      )}
                      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-1.5 py-1">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                            title="Move left"
                          >
                            <ArrowUp className="h-3 w-3 -rotate-90" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                            title="Move right"
                          >
                            <ArrowDown className="h-3 w-3 -rotate-90" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="rounded p-1 text-red-500 hover:bg-red-50"
                          title="Remove image"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Per-Color Variant Image Overrides */}
            {colors.length > 0 && (
              <div className="border-t border-slate-200 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-700">
                  Color-Linked Images (optional — defaults to parent images if empty)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {colors.map((c) => {
                    const cImgs = colorImages[c] || [];
                    return (
                      <div
                        key={c}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {cImgs[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cImgs[0]}
                              alt={c}
                              className="h-9 w-9 shrink-0 rounded border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-dashed border-slate-300 bg-white text-[10px] text-slate-400">
                              Parent
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold capitalize text-slate-800">
                              {c}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {cImgs.length > 0
                                ? `${cImgs.length} custom image(s)`
                                : 'Using parent images'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            ref={(el) => {
                              colorFileInputRefs.current[c] = el;
                            }}
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.length) {
                                uploadFiles(e.target.files, c);
                                e.target.value = '';
                              }
                            }}
                          />
                          <button
                            type="button"
                            disabled={uploadingColor === c}
                            onClick={() => colorFileInputRefs.current[c]?.click()}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                          >
                            {uploadingColor === c ? 'Uploading...' : 'Upload'}
                          </button>
                          {cImgs.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setColorImages((prev) => {
                                  const next = { ...prev };
                                  delete next[c];
                                  return next;
                                })
                              }
                              className="rounded p-1 text-red-500 hover:bg-red-50"
                              title="Reset to parent images"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading || Boolean(uploadingColor)}
              className="flex items-center gap-2 rounded-lg bg-[#6FC341] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5bb32f] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {isEditing
                  ? `Save All Variants (${variants.length})`
                  : `Create Product (${variants.length} Variants)`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
