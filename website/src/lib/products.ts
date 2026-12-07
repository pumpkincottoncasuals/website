import { createClient } from '@supabase/supabase-js';
import { MOCK_PRODUCTS } from '@/data/products';
import { Product, ProductVariant } from '@/types';

export interface DbProductRow {
  id: string;
  sku: string;
  product_group_id: string;
  title: string;
  description: string;
  categories: string[];
  color: string;
  size: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  images: string[];
  status: 'active' | 'draft' | 'archived';
  created_at: string;
  updated_at: string;
}

const COLOR_HEX_MAP: Record<string, string> = {
  blue: '#1E3A8A',
  navy: '#1E3A8A',
  sky: '#4FC3F7',
  pink: '#F48FB1',
  coral: '#FF7043',
  red: '#E53935',
  yellow: '#FDD835',
  green: '#2E7D32',
  olive: '#556B2F',
  white: '#FFFFFF',
  black: '#212121',
  beige: '#D7CCC8',
  cream: '#FFF8E1',
  teal: '#80CBC4',
  purple: '#7E57C2',
  orange: '#FF7043',
};

export function parseSizes(rawSize: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of rawSize.split(',')) {
    const trimmed = part.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

function getColorHex(color: string): string {
  const key = color.trim().toLowerCase();
  return COLOR_HEX_MAP[key] || '#9E9E9E';
}

function mapCategory(categories: string[]): Product['category'] {
  if (categories.includes('girl')) return 'girls';
  if (categories.includes('boy')) return 'boys';
  return 'unisex';
}

function mapSeason(categories: string[]): string {
  const seasons: string[] = [];
  if (categories.includes('summer')) seasons.push('Summer');
  if (categories.includes('winter')) seasons.push('Winter');
  return seasons.length > 0 ? seasons.join(' / ') : 'All Season';
}

export function mapDbProductToProduct(
  row: DbProductRow,
  siblingRows: DbProductRow[] = []
): Product {
  const mrp = Number(row.mrp);
  const price = Number(row.selling_price);
  const discountPercent =
    mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const activeGroup = siblingRows.length > 0 ? siblingRows : [row];
  const uniqueSizes = Array.from(
    new Set(
      activeGroup.flatMap((r) => parseSizes(r.size).map((s) => s.toUpperCase()))
    )
  );
  const uniqueColors = Array.from(
    new Set(activeGroup.map((r) => r.color.toLowerCase()))
  ).map((c) => ({
    name: c.charAt(0).toUpperCase() + c.slice(1),
    hex: getColorHex(c),
  }));

  const variants: ProductVariant[] = activeGroup.map((r) => ({
    id: r.id,
    sku: r.sku,
    color: r.color,
    size: r.size,
    price: Number(r.selling_price),
    originalPrice: Number(r.mrp),
    stockQuantity: Number(r.stock_quantity),
    images: r.images,
  }));

  return {
    id: row.id,
    slug: row.sku,
    sku: row.sku,
    productGroupId: row.product_group_id,
    name: row.title,
    brand: 'Pumkin Cotton Casuals',
    category: mapCategory(row.categories),
    subcategory: mapSeason(row.categories),
    price,
    originalPrice: mrp,
    discountPercent,
    rating: 4.8,
    reviewCount: 24,
    images: row.images,
    description: row.description,
    features: [
      '100% Pure Combed Cotton',
      'Skin-friendly azo-free dyes',
      'Breathable all-day comfort fit',
    ],
    fabric: '100% Pure Combed Cotton',
    careInstructions: [
      'Machine wash gentle at 30°C',
      'Wash inside out with similar colors',
      'Do not bleach',
    ],
    sizes:
      uniqueSizes.length > 0
        ? uniqueSizes
        : parseSizes(row.size).map((s) => s.toUpperCase()),
    colors:
      uniqueColors.length > 0
        ? uniqueColors
        : [
            {
              name: row.color.charAt(0).toUpperCase() + row.color.slice(1),
              hex: getColorHex(row.color),
            },
          ],
    inStock: Number(row.stock_quantity) > 0,
    stockQuantity: Number(row.stock_quantity),
    status: row.status,
    variants,
    isOrganic: true,
    season: mapSeason(row.categories),
  };
}

function getPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface ProductQueryFilters {
  category?: string;
  color?: string;
  size?: string;
  q?: string;
}

export async function fetchActiveProducts(
  filters: ProductQueryFilters = {}
): Promise<Product[]> {
  const supabase = getPublicSupabaseClient();

  if (supabase) {
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (filters.category) {
        const cat = filters.category.trim().toLowerCase();
        if (['winter', 'summer', 'girl', 'boy'].includes(cat)) {
          query = query.contains('categories', [cat]);
        }
      }
      if (filters.color) {
        query = query.eq('color', filters.color.trim().toLowerCase());
      }
      if (filters.size) {
        const safeSize = filters.size.trim().toLowerCase().replace(/[%_]/g, '\\$&');
        query = query.ilike('size', `%${safeSize}%`);
      }
      if (filters.q) {
        const safeQ = filters.q.trim().replace(/[%_]/g, '\\$&');
        query = query.or(`title.ilike.%${safeQ}%,sku.ilike.%${safeQ}%`);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        const targetSize = filters.size?.trim().toLowerCase();
        const rows = targetSize
          ? (data as DbProductRow[]).filter((row) =>
              parseSizes(row.size).some((s) => s.toLowerCase() === targetSize)
            )
          : (data as DbProductRow[]);

        const groups = new Map<string, DbProductRow[]>();
        for (const row of rows) {
          const list = groups.get(row.product_group_id) ?? [];
          list.push(row);
          groups.set(row.product_group_id, list);
        }

        return Array.from(groups.values()).map((groupRows) => {
          const representative =
            groupRows.find((r) => Number(r.stock_quantity) > 0) ?? groupRows[0];
          return mapDbProductToProduct(representative, groupRows);
        });
      }
    } catch {
      // Fallback to mock catalog if DB is not yet migrated
    }
  }

  return MOCK_PRODUCTS.filter((p) => {
    if (filters.category) {
      const cat = filters.category.toLowerCase();
      const matchesCat =
        (cat === 'girl' && p.category === 'girls') ||
        (cat === 'boy' && p.category === 'boys') ||
        p.category.toLowerCase() === cat ||
        (p.season?.toLowerCase().includes(cat) ?? false);
      if (!matchesCat) return false;
    }
    if (filters.color) {
      const c = filters.color.toLowerCase();
      if (!p.colors.some((col) => col.name.toLowerCase().includes(c))) {
        return false;
      }
    }
    if (filters.size) {
      const s = filters.size.toLowerCase();
      if (!p.sizes.some((sz) => sz.toLowerCase() === s)) {
        return false;
      }
    }
    if (filters.q) {
      const q = filters.q.toLowerCase();
      if (
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });
}

export async function fetchProductBySkuOrSlug(
  skuOrSlug: string
): Promise<{ product: Product; variants: ProductVariant[] } | null> {
  const normalized = skuOrSlug.trim().toLowerCase();
  const supabase = getPublicSupabaseClient();

  if (supabase) {
    try {
      const { data: row, error } = await supabase
        .from('products')
        .select('*')
        .eq('sku', normalized)
        .eq('status', 'active')
        .maybeSingle();

      if (!error && row) {
        const typedRow = row as DbProductRow;
        const { data: siblings } = await supabase
          .from('products')
          .select('*')
          .eq('product_group_id', typedRow.product_group_id)
          .eq('status', 'active')
          .order('size', { ascending: true });

        const mapped = mapDbProductToProduct(
          typedRow,
          (siblings as DbProductRow[] | null) ?? [typedRow]
        );
        return {
          product: mapped,
          variants: mapped.variants ?? [],
        };
      }
    } catch {
      // Fallback to mock catalog
    }
  }

  const mockMatch = MOCK_PRODUCTS.find(
    (p) =>
      p.slug.toLowerCase() === normalized || p.sku.toLowerCase() === normalized
  );
  if (!mockMatch) return null;

  return {
    product: mockMatch,
    variants: [],
  };
}

