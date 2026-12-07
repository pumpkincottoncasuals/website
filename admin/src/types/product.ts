export const PRODUCT_CATEGORIES = ['winter', 'summer', 'girl', 'boy'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_STATUSES = ['active', 'draft', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductRecord {
  id: string;
  sku: string;
  product_group_id: string;
  title: string;
  description: string;
  categories: ProductCategory[];
  color: string;
  size: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  images: string[];
  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

export interface ProductListResponse {
  products: ProductRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

