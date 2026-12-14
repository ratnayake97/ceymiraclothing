# Ceymira Clothing — Girls Edition (`ceymiraclothing`)

Modern Sri Lankan boutique clothing e-commerce platform built with **MVC Architecture**, **Multi-Image Gallery**, **Supabase Cloud Database & Storage**, **Direct WhatsApp Checkout**, and **Vercel Serverless Security**.

## Architecture (MVC)
- **Backend Models (`src/models/`):** `ProductModel.js`, `OrderModel.js`, `SettingsModel.js`, `AuditModel.js`, `db.js`
- **Backend Controllers & Router (`src/controllers/`, `src/routes/`):** `AuthController.js`, `ProductController.js`, `OrderController.js`, `SettingsController.js`, `apiRouter.js`
- **Frontend MVC (`public/js/`):**
  - `models/StoreModel.js` + `supabase-client.js`
  - `views/StoreView.js`, `views/AdminView.js`
  - `controllers/AppController.js`
- **Vercel Serverless Functions (`api/`):** `api/auth/*`, `api/products.js`, `api/orders.js`, `api/settings.js`

## Key Features
- **Mix & Match Outfit Studio:** Pair Top/Blouse + Bottom/Skirt + Accessory with automatic bundle discount.
- **Smart "Find My Fit" Calculator:** Recommends exact Ceymira sizes to reduce returns.
- **Multi-Image Product Gallery & CRUD:** Upload multiple photos per item with cover selection.
- **Direct WhatsApp Order Receipt:** Logs orders and opens pre-filled WhatsApp checkout.
- **Enterprise Security:** HMAC-SHA256 JWT sessions, SHA-256 + Pepper PIN hashing, brute-force rate limiting, 5-minute idle auto-lock, and security audit logs.

## Quick Deploy (Vercel + Supabase)
1. Run `supabase-schema.sql` in your Supabase SQL Editor.
2. Import `ratnayake97/ceymiraclothing` into Vercel with project name `ceymiraclothing`.
3. Add environment variables from `.env.example` and deploy.
