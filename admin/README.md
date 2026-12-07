# Pumkin Cotton Casuals — Inventory Admin Panel

Authenticated Stock & Inventory Management Admin Panel built with Next.js, Tailwind CSS, and Supabase (PostgreSQL + Storage + Auth), integrated with the `website/` storefront.

## Setup

1. **Run the Database & Storage Migration**
   Execute [`001_create_products.sql`](supabase/migrations/001_create_products.sql) in your Supabase SQL Editor. This creates:
   - `public.products` table with constraints (`selling_price <= mrp`, `stock_quantity >= 0`, `status IN ('active', 'draft', 'archived')`) and automatic `product_group_id` extraction from `sku`.
   - Row Level Security policy allowing public read only for `status = 'active'`.
   - `product-images` public storage bucket.

2. **Environment Variables (`.env`)**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS` *(optional)* — Comma-separated list of admin email addresses allowed to access `/admin/*` and `/api/admin/*`.

3. **Run Locally**
   - Admin Panel (port 3001): `npm run dev` inside `admin/` -> `http://localhost:3001/admin/inventory`
   - Storefront (port 3000): `npm run dev` inside `website/` -> `http://localhost:3000`

