-- =========================================================
-- CEYMIRA CLOTHING - SUPABASE CLOUD DATABASE & STORAGE SCHEMA
-- Run this script in Supabase Dashboard -> SQL Editor
-- =========================================================

-- 1. PRODUCTS TABLE (Supports Multiple Images via JSONB)
CREATE TABLE IF NOT EXISTS ceymira_clothing_products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  occasion TEXT,
  fabric TEXT,
  price NUMERIC NOT NULL,
  "compareAtPrice" NUMERIC,
  description TEXT,
  colors JSONB DEFAULT '[]'::jsonb,
  sizes JSONB DEFAULT '{}'::jsonb,
  "sizeSpecs" JSONB DEFAULT '{}'::jsonb,
  "outfitRole" TEXT DEFAULT 'dress',
  "isPreOrder" BOOLEAN DEFAULT false,
  "isFeatured" BOOLEAN DEFAULT false,
  "isNewArrival" BOOLEAN DEFAULT true,
  image TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 2. WHATSAPP ORDERS TABLE
CREATE TABLE IF NOT EXISTS ceymira_clothing_orders (
  id TEXT PRIMARY KEY,
  "orderNumber" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "customerPhone" TEXT,
  district TEXT,
  address TEXT,
  "paymentMethod" TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  subtotal NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  "deliveryFee" NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  note TEXT,
  status TEXT DEFAULT 'Pending WhatsApp',
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 3. STORE SETTINGS & SECURITY CREDENTIALS TABLE
CREATE TABLE IF NOT EXISTS ceymira_clothing_settings (
  id TEXT PRIMARY KEY,
  "storeName" TEXT DEFAULT 'Ceymira Clothing',
  tagline TEXT,
  "whatsappNumber" TEXT DEFAULT '94771234567',
  currency TEXT DEFAULT 'LKR',
  "colomboDeliveryFee" NUMERIC DEFAULT 350,
  "outstationDeliveryFee" NUMERIC DEFAULT 450,
  "freeDeliveryThreshold" NUMERIC DEFAULT 8500,
  "bankTransferDiscountPct" NUMERIC DEFAULT 5,
  "bundleDiscountPct" NUMERIC DEFAULT 10,
  "adminPinHash" TEXT,
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SECURITY AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS ceymira_clothing_audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  actor TEXT DEFAULT 'Admin',
  details TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SUPABASE CLOUD STORAGE BUCKET FOR PRODUCT PHOTOS
INSERT INTO storage.buckets (id, name, public)
VALUES ('ceymira-clothing-images', 'ceymira-clothing-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read & anon upload to product image bucket (for boutique storefront & admin)
DROP POLICY IF EXISTS "Public Read Clothing Images" ON storage.objects;
CREATE POLICY "Public Read Clothing Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'ceymira-clothing-images');

DROP POLICY IF EXISTS "Public Upload Clothing Images" ON storage.objects;
CREATE POLICY "Public Upload Clothing Images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'ceymira-clothing-images');

-- Enable RLS with open policies for storefront + token-guarded admin writes
ALTER TABLE ceymira_clothing_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE ceymira_clothing_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ceymira_clothing_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ceymira_clothing_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on clothing products" ON ceymira_clothing_products;
CREATE POLICY "Allow all on clothing products" ON ceymira_clothing_products FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on clothing orders" ON ceymira_clothing_orders;
CREATE POLICY "Allow all on clothing orders" ON ceymira_clothing_orders FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on clothing settings" ON ceymira_clothing_settings;
CREATE POLICY "Allow all on clothing settings" ON ceymira_clothing_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on clothing audit logs" ON ceymira_clothing_audit_logs;
CREATE POLICY "Allow all on clothing audit logs" ON ceymira_clothing_audit_logs FOR ALL USING (true) WITH CHECK (true);
