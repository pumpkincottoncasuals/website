'use client';

import React, { useState, useRef } from 'react';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  ProductCategory,
  ProductRecord,
  ProductStatus,
} from '@/types/product';
import {
  SKU_REGEX,
  extractProductGroupId,
  normalizeSku,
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
} from 'lucide-react';

interface ProductFormModalProps {
  product: ProductRecord | null;
  onClose: () => void;
  onSaved: (product: ProductRecord, isNew: boolean) => void;
}

export function ProductFormModal({
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(product);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(product?.title ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [categories, setCategories] = useState<ProductCategory[]>(
    product?.categories ?? ['summer']
  );
  const [color, setColor] = useState(product?.color ?? '');
  const [size, setSize] = useState(product?.size ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [mrp, setMrp] = useState(product ? String(product.mrp) : '');
  const [sellingPrice, setSellingPrice] = useState(
    product ? String(product.selling_price) : ''
  );
  const [stockQuantity, setStockQuantity] = useState(
    product ? String(product.stock_quantity) : '0'
  );
  const [status, setStatus] = useState<ProductStatus>(
    product?.status ?? 'active'
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const normalizedSku = normalizeSku(sku);
  const groupId = normalizedSku ? extractProductGroupId(normalizedSku) : '';

  const toggleCategory = (cat: ProductCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploading(true);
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

      setImages((prev) => [...prev, ...(data.urls || [])]);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    } catch {
      setServerError('Image upload failed. Check your connection.');
    } finally {
      setUploading(false);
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

  const validateClient = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (title.trim().length < 2) {
      nextErrors.title = 'Title is required (min 2 characters).';
    }
    if (description.trim().length < 5) {
      nextErrors.description = 'Description is required (min 5 characters).';
    }
    if (categories.length === 0) {
      nextErrors.categories = 'Select at least one category.';
    }
    if (!color.trim()) {
      nextErrors.color = 'Color is required.';
    }
    if (!size.trim()) {
      nextErrors.size = 'Size is required.';
    }
    if (!normalizedSku || !SKU_REGEX.test(normalizedSku)) {
      nextErrors.sku =
        'SKU must be lowercase letters, numbers, and hyphens (e.g., 1042-blue-6m).';
    }

    const mrpNum = Number(mrp);
    const sellingNum = Number(sellingPrice);
    const stockNum = Number(stockQuantity);

    if (!Number.isFinite(mrpNum) || mrpNum <= 0) {
      nextErrors.mrp = 'MRP must be greater than 0.';
    }
    if (!Number.isFinite(sellingNum) || sellingNum <= 0) {
      nextErrors.selling_price = 'Selling price must be greater than 0.';
    } else if (Number.isFinite(mrpNum) && sellingNum > mrpNum) {
      nextErrors.selling_price = 'Selling price cannot exceed MRP.';
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      nextErrors.stock_quantity = 'Stock quantity must be a non-negative integer.';
    }
    if (images.length === 0) {
      nextErrors.images = 'Upload or add at least one product image.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        sku: normalizedSku,
        title: title.trim(),
        description: description.trim(),
        categories,
        color: color.trim().toLowerCase(),
        size: size.trim().toLowerCase(),
        mrp: Number(mrp),
        selling_price: Number(sellingPrice),
        stock_quantity: Number(stockQuantity),
        images,
        status,
      };

      const endpoint = isEditing
        ? `/api/admin/products/${encodeURIComponent(product!.sku)}`
        : '/api/admin/products';

      const res = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Failed to save product');
        setSubmitting(false);
        return;
      }

      onSaved(data.product, !isEditing);
    } catch {
      setServerError('Network error while saving product.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? `Edit Product (${product?.sku})` : 'Add New Product'}
            </h2>
            <p className="text-xs text-slate-500">
              Fields marked with * are required. First image is the primary thumbnail.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {serverError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Title & SKU */}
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
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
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
                SKU Code *
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="1042-blue-6m"
                className={`w-full rounded-lg border px-3 py-2 font-mono text-sm lowercase focus:outline-none ${
                  errors.sku
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-[#6FC341]'
                }`}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                URL:{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  /product/{normalizedSku || '{sku}'}
                </code>
                {groupId && (
                  <>
                    {' '}
                    • Group:{' '}
                    <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                      {groupId}
                    </code>
                  </>
                )}
              </p>
              {errors.sku && (
                <p className="mt-1 text-xs text-red-600">{errors.sku}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description (fabric, details & care) *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="100% combed organic cotton, gentle machine wash..."
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                errors.description
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-[#6FC341]'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Categories */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Categories *
            </label>
            <div className="flex flex-wrap gap-2.5">
              {PRODUCT_CATEGORIES.map((cat) => {
                const checked = categories.includes(cat);
                return (
                  <label
                    key={cat}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold capitalize transition-colors ${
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

          {/* Color, Size, Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Color *
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="blue"
                className={`w-full rounded-lg border px-3 py-2 text-sm lowercase focus:outline-none ${
                  errors.color
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-[#6FC341]'
                }`}
              />
              {errors.color && (
                <p className="mt-1 text-xs text-red-600">{errors.color}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Size / Age *
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="6-12m"
                className={`w-full rounded-lg border px-3 py-2 text-sm lowercase focus:outline-none ${
                  errors.size
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-[#6FC341]'
                }`}
              />
              {errors.size && (
                <p className="mt-1 text-xs text-red-600">{errors.size}</p>
              )}
            </div>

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

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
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
                Selling Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="599"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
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

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                  errors.stock_quantity
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-[#6FC341]'
                }`}
              />
              {errors.stock_quantity && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.stock_quantity}
                </p>
              )}
            </div>
          </div>

          {/* Image Uploader */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Product Images * (Index 0 = Primary Thumbnail)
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-colors ${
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
                  <Upload className="mb-1.5 h-6 w-6 text-slate-400" />
                  <p className="text-xs font-medium text-slate-700">
                    Drag & drop images here, or click to browse
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    JPG, PNG, WEBP, GIF up to 5MB each
                  </p>
                </>
              )}
            </div>

            {/* Or add image by URL */}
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

            {/* Image Preview & Reorder List */}
            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Product preview ${idx + 1}`}
                      className="h-24 w-full object-cover"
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
              disabled={submitting || uploading}
              className="flex items-center gap-2 rounded-lg bg-[#6FC341] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5bb32f] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

