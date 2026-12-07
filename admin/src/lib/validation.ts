import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '@/types/product';

export const SKU_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function normalizeSku(sku: string): string {
  return sku.trim().toLowerCase();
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
    size: z.string().trim().toLowerCase().min(1, 'Size is required').max(40),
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

export type ProductPayloadInput = z.infer<typeof productPayloadSchema>;

