# E-Commerce Inventory Admin Panel — Specification

This document provides the technical specification for building and integrating a lean **Stock & Inventory Management Admin Panel** into the existing e-commerce codebase.

---

## 1. Objective

Build an authenticated Admin Panel where administrators can:
1. **Upload (Create)** new product SKUs with images, pricing, categories, and stock counts.
2. **Edit (Update)** product details, pricing, visibility, and live stock quantities.
3. **Remove (Soft Delete)** products by archiving them so historical order references remain intact.
4. **Sync with Storefront** so active products and their variants (grouped by SKU prefix) render accurately on the website.

---

## 2. Data Model / Product Schema

Adapt the following schema to the existing database/ORM in the repository (e.g., Prisma, Mongoose, SQL, Drizzle, Supabase).

| Field | Type | Constraints / Rules | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `ObjectId` | Primary Key | Internal database record ID |
| `sku` | `String` | **Unique**, Required, Lowercase | Format: `{4-digit-id}-{color}-{size}` (e.g., `1042-blue-6m`). Also used as the **URL slug**. |
| `product_group_id` | `String` | Indexed, Auto-generated | Auto-extracted first 4 digits of `sku` (e.g., `1042`). Links color/size variants together. |
| `title` | `String` | Required | Product display title |
| `description` | `Text` | Required | Product details, fabric, and care info |
| `categories` | `String[]` (Array) | Required, Min 1 | Multi-select from: `winter`, `summer`, `girl`, `boy` |
| `color` | `String` | Required, Lowercase | Variant color (e.g., `blue`, `pink`) |
| `size` | `String` | Required, Lowercase | Variant size/age (e.g., `6-12m`, `2-3y`) |
| `mrp` | `Decimal` / `Number` | Required, `> 0` | Maximum Retail Price (shown with strikethrough if discounted) |
| `selling_price` | `Decimal` / `Number` | Required, `> 0`, `<= mrp` | Actual checkout price |
| `stock_quantity` | `Integer` | Required, `>= 0`, Default `0` | Current available inventory count |
| `images` | `String[]` (URLs) | Required, Min 1 | Index `0` is the main thumbnail; remaining are gallery images |
| `status` | `Enum` | Default `'active'` | One of: `'active'`, `'draft'`, `'archived'` |
| `created_at` | `Timestamp` | Auto | Creation timestamp |
| `updated_at` | `Timestamp` | Auto | Last updated timestamp |

---

## 3. Core Business Rules & Validation

* **SKU & URL Slug:**
  * `sku` must be unique and URL-safe (lowercase alphanumeric + hyphens).
  * Automatically derive `product_group_id` from the first 4 digits of `sku` on create/update.
* **Pricing Guardrail:**
  * Reject any create/update request where `selling_price > mrp`.
* **Stock Integrity:**
  * Enforce `stock_quantity >= 0` at both the API and database levels to prevent negative stock.
  * When `stock_quantity === 0`, the storefront should display the item as **Out of Stock** and disable Add-to-Cart.
* **Soft Delete (Archive):**
  * Clicking **Remove** in the admin panel must set `status = 'archived'` rather than hard-deleting the row from the database.
  * Archived items must never appear on the public storefront.

---

## 4. API Endpoints

Integrate these endpoints into the existing backend router and protect all `/api/admin/*` routes with the project's existing admin authentication middleware.

### Admin Endpoints
* `GET /api/admin/products` — List products with pagination, search (`sku`, `title`), and filters (`category`, `status`, `out_of_stock=true`).
* `POST /api/admin/products` — Create a new SKU item (handles image upload or URLs).
* `PUT /api/admin/products/:sku` — Full update of a product's details, pricing, images, or status.
* `PATCH /api/admin/products/:sku/stock` — Quick inline stock count update (`{ stock_quantity: number }`).
* `DELETE /api/admin/products/:sku` — Soft-delete by setting `status = 'archived'`.

### Storefront Endpoints (If not already present)
* `GET /api/products` — Fetch `status = 'active'` products with filters for `category` (`winter`, `summer`, `girl`, `boy`), `color`, and `size`.
* `GET /api/products/:sku` — Fetch product details by `sku` **plus** all sibling active variants sharing the same `product_group_id` so the product page can render color/size selectors.

---

## 5. Admin Panel UI Requirements

Mount the admin panel under `/admin/inventory` (or follow the existing admin route convention).

### A. Inventory List View
* **Header:** Page title + **"Add New Product"** button.
* **Search & Filters:**
  * Search bar (by `title` or `sku`).
  * Filter pills/dropdowns for Categories (`winter`, `summer`, `girl`, `boy`), Status (`active`, `draft`, `archived`), and `Out of Stock`.
* **Data Table Columns:**
  * Thumbnail image
  * Title & SKU
  * Categories (badges)
  * Color / Size
  * Price (Selling Price + MRP)
  * **Inline Stock Control:** Quick `-` / `+` buttons or number input to update `stock_quantity` without opening the edit modal.
  * **Status Toggle:** Quick switch between `active` and `draft`.
  * **Actions:** `Edit` button and `Remove` (Archive) button with a confirmation dialog.

### B. Add / Edit Product Form
* **Inputs:** Title, Description, Categories (multi-select checkboxes for `winter`, `summer`, `girl`, `boy`), Color, Size, SKU Code (with helper showing the resulting URL `/product/{sku}`), MRP, Selling Price, Stock Quantity, Status dropdown.
* **Image Uploader:** Drag-and-drop or file picker supporting multiple images, with the ability to reorder or remove images (first image = primary thumbnail).
* **Client-Side Validation:** Highlight invalid SKU format, `selling_price > mrp`, or negative stock before submission.

---

## 6. Integration Guidelines for Antigravity

Before writing code, inspect the existing repository and follow these steps:

1. **Match the Existing Stack:** Use the project's existing framework, styling system (e.g., Tailwind CSS, MUI, Shadcn), state management, and database/ORM. Do not introduce unnecessary third-party libraries.
2. **Reuse Auth & Storage:**
   * Protect `/admin/*` pages and `/api/admin/*` routes using the existing authentication/role-check mechanism.
   * Use the existing image upload pipeline (e.g., Cloudinary, S3, Firebase Storage, or local uploads). If none exists, implement a clean upload handler and document the required environment variables.
3. **Database Migrations:** Create a non-destructive migration for any new columns or tables.
4. **Storefront Compatibility:** Ensure existing storefront product cards and product detail pages read from the same `products` collection/table and respect `status === 'active'` and `stock_quantity`.