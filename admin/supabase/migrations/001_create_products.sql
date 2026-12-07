-- Migration: Create products table and product-images storage bucket
-- Non-destructive migration for Pumkin Cotton Casuals Inventory Admin & Storefront

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  product_group_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  categories TEXT[] NOT NULL CHECK (array_length(categories, 1) >= 1),
  color TEXT NOT NULL,
  size TEXT NOT NULL,
  mrp NUMERIC(10, 2) NOT NULL CHECK (mrp > 0),
  selling_price NUMERIC(10, 2) NOT NULL CHECK (selling_price > 0 AND selling_price <= mrp),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  images TEXT[] NOT NULL CHECK (array_length(images, 1) >= 1),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT products_sku_format_chk CHECK (sku ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

-- Indexes for storefront & admin queries
CREATE INDEX IF NOT EXISTS idx_products_product_group_id ON public.products (product_group_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_categories ON public.products USING GIN (categories);
CREATE INDEX IF NOT EXISTS idx_products_color_size ON public.products (color, size);

-- Auto-update updated_at and normalize fields
CREATE OR REPLACE FUNCTION public.handle_products_before_write()
RETURNS TRIGGER AS $$
BEGIN
  NEW.sku := lower(trim(NEW.sku));
  NEW.color := lower(trim(NEW.color));
  NEW.size := lower(trim(NEW.size));
  NEW.product_group_id := COALESCE(
    NULLIF(substring(NEW.sku FROM '^([0-9]{4})'), ''),
    split_part(NEW.sku, '-', 1)
  );
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_before_write ON public.products;
CREATE TRIGGER trg_products_before_write
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_products_before_write();

-- Row Level Security
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Storefront public read: only active products are visible publicly
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products
  FOR SELECT
  USING (status = 'active');

-- Storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'product-images');

