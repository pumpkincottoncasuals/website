import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '@/types/product';

export const SKU_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function normalizeSku(sku: string): string {
  return sku.trim().toLowerCase();
}

export function sanitizeSkuSegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildVariantSku(
  styleCode: string,
  color: string,
  size: string
): string {
  return [styleCode, color, size]
    .map(sanitizeSkuSegment)
    .filter(Boolean)
    .join('-');
}

export function parseSizes(rawSize: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of rawSize.split(',')) {
    const normalized = part.trim().toLowerCase();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

export function formatSizes(sizes: string[]): string {
  return parseSizes(sizes.join(',')).join(',');
}

export function extractProductGroupId(sku: string): string {
  const normalized = normalizeSku(sku);
  const fourDigitMatch = normalized.match(/^(\d{4})/);
  if (fourDigitMatch) {
    return fourDigitMatch[1];
  }
  return normalized.split('-')[0] || normalized;
}

export const productPayloadSchema = z
  .object({
    sku: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'SKU must be at least 3 characters')
      .max(120, 'SKU is too long')
      .regex(
        SKU_REGEX,
        'SKU must contain only lowercase letters, numbers, and hyphens (e.g., 1042-blue-6m)'
      ),
    title: z.string().trim().min(2, 'Title is required').max(200),
    description: z.string().trim().min(5, 'Description is required'),
    categories: z
      .array(z.enum(PRODUCT_CATEGORIES))
      .min(1, 'Select at least one category'),
    color: z.string().trim().toLowerCase().min(1, 'Color is required').max(60),
    size: z
      .string()
      .trim()
      .toLowerCase()
      .transform((val) => formatSizes(parseSizes(val)))
      .refine((val) => parseSizes(val).length >= 1, {
        message: 'At least one size is required',
      })
      .refine((val) => parseSizes(val).every((s) => s.length <= 40), {
        message: 'Each size must be 40 characters or fewer',
      }),
    mrp: z.coerce.number().positive('MRP must be greater than 0'),
    selling_price: z.coerce
      .number()
      .positive('Selling price must be greater than 0'),
    stock_quantity: z.coerce
      .number()
      .int('Stock quantity must be a whole number')
      .min(0, 'Stock quantity cannot be negative'),
    images: z
      .array(z.string().trim().min(1))
      .min(1, 'At least one product image is required'),
    status: z.enum(PRODUCT_STATUSES).default('active'),
  })
  .refine((data) => data.selling_price <= data.mrp, {
    message: 'Selling price cannot exceed MRP',
    path: ['selling_price'],
  });

export const stockPatchSchema = z.object({
  stock_quantity: z.coerce
    .number()
    .int('Stock quantity must be a whole number')
    .min(0, 'Stock quantity cannot be negative'),
});

export const variantItemSchema = z.object({
  id: z.string().uuid().optional(),
  original_sku: z.string().trim().toLowerCase().optional(),
  sku: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Variant SKU must be at least 3 characters')
    .max(120, 'Variant SKU is too long')
    .regex(
      SKU_REGEX,
      'SKU must contain only lowercase letters, numbers, and hyphens'
    ),
  color: z.string().trim().toLowerCase().min(1, 'Color is required').max(60),
  size: z.string().trim().toLowerCase().min(1, 'Size is required').max(40),
  stock_quantity: z.coerce
    .number()
    .int('Stock quantity must be a whole number')
    .min(0, 'Stock quantity cannot be negative'),
  selling_price: z
    .union([z.coerce.number().positive('Price must be greater than 0'), z.null(), z.undefined()])
    .optional(),
  images: z.array(z.string().trim().min(1)).optional(),
});

export const batchProductPayloadSchema = z
  .object({
    product_group_id: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'Style / Parent code is required')
      .max(60)
      .regex(
        SKU_REGEX,
        'Style code must contain only lowercase letters, numbers, and hyphens'
      ),
    title: z.string().trim().min(2, 'Title is required').max(200),
    description: z.string().trim().min(5, 'Description is required'),
    categories: z
      .array(z.enum(PRODUCT_CATEGORIES))
      .min(1, 'Select at least one category'),
    mrp: z.coerce.number().positive('MRP must be greater than 0'),
    selling_price: z.coerce
      .number()
      .positive('Base selling price must be greater than 0'),
    images: z
      .array(z.string().trim().min(1))
      .min(1, 'At least one parent product image is required'),
    status: z.enum(PRODUCT_STATUSES).default('active'),
    variants: z
      .array(variantItemSchema)
      .min(1, 'At least one Color × Size variant is required'),
  })
  .refine((data) => data.selling_price <= data.mrp, {
    message: 'Base selling price cannot exceed MRP',
    path: ['selling_price'],
  })
  .superRefine((data, ctx) => {
    const seenSkus = new Set<string>();
    data.variants.forEach((v, idx) => {
      if (seenSkus.has(v.sku)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate SKU "${v.sku}" in variant matrix`,
          path: ['variants', idx, 'sku'],
        });
      }
      seenSkus.add(v.sku);

      const effectivePrice = v.selling_price ?? data.selling_price;
      if (effectivePrice > data.mrp) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Variant price (₹${effectivePrice}) cannot exceed MRP (₹${data.mrp})`,
          path: ['variants', idx, 'selling_price'],
        });
      }
    });
  });

export type ProductPayloadInput = z.infer<typeof productPayloadSchema>;
export type BatchProductPayloadInput = z.infer<typeof batchProductPayloadSchema>;

