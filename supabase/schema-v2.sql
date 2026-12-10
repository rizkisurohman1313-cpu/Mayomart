-- ============================================================
-- Mayo Mart - Schema V2 Migration
-- Jalankan di Supabase Dashboard > SQL Editor (setelah schema.sql & seed.sql)
-- ============================================================

-- ============================================================
-- 1. NEW COLUMNS on products
-- ============================================================
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS sku text UNIQUE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS brand text NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS discount_price integer CHECK (discount_price >= 0);
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_promo boolean NOT NULL DEFAULT false;

-- ============================================================
-- 2. NEW CATEGORIES
-- ============================================================
INSERT INTO public.categories (id, name, icon_name, sort_order) VALUES
  ('c6', 'Produk Segar', 'Carrot', 5),
  ('c7', 'Ibu & Bayi', 'Baby', 6)
ON CONFLICT (id) DO UPDATE SET name = excluded.name, icon_name = excluded.icon_name, sort_order = excluded.sort_order;

-- ============================================================
-- 3. EXTENSIONS & INDEXES
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON public.products USING gin (lower(name) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_is_promo ON public.products (is_promo) WHERE is_promo = true;
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products (sku);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products (brand);

-- ============================================================
-- 4. BACKFILL SKU for existing 53 products
-- ============================================================
UPDATE public.products SET sku = 'SKU-' || UPPER(id) WHERE sku IS NULL;

-- ============================================================
-- 5. BACKFILL BRAND from product names
-- ============================================================
-- Sembako (c3)
UPDATE public.products SET brand = 'Indomie'        WHERE id = 'p1'  AND brand = '';
UPDATE public.products SET brand = 'Setra Ramos'    WHERE id = 'p2'  AND brand = '';
UPDATE public.products SET brand = 'Bimoli'         WHERE id = 'p3'  AND brand = '';
UPDATE public.products SET brand = 'Gulaku'         WHERE id = 'p9'  AND brand = '';
UPDATE public.products SET brand = 'Segitiga Biru'  WHERE id = 'p10' AND brand = '';
UPDATE public.products SET brand = 'Mie Sedaap'     WHERE id = 'p11' AND brand = '';
UPDATE public.products SET brand = 'Lokal'          WHERE id = 'p12' AND brand = '';
UPDATE public.products SET brand = 'ABC'            WHERE id = 'p13' AND brand = '';
UPDATE public.products SET brand = 'Refina'         WHERE id = 'p14' AND brand = '';
UPDATE public.products SET brand = 'Ultra Milk'     WHERE id = 'p15' AND brand = '';
UPDATE public.products SET brand = 'Lokal'          WHERE id = 'p43' AND brand = '';
UPDATE public.products SET brand = 'Lokal'          WHERE id = 'p44' AND brand = '';
UPDATE public.products SET brand = 'Blue Band'      WHERE id = 'p45' AND brand = '';

-- Makanan Ringan (c1)
UPDATE public.products SET brand = 'Chitato'        WHERE id = 'p4'  AND brand = '';
UPDATE public.products SET brand = 'Sari Roti'      WHERE id = 'p8'  AND brand = '';
UPDATE public.products SET brand = 'Taro'           WHERE id = 'p16' AND brand = '';
UPDATE public.products SET brand = 'Oreo'           WHERE id = 'p17' AND brand = '';
UPDATE public.products SET brand = 'SilverQueen'    WHERE id = 'p18' AND brand = '';
UPDATE public.products SET brand = 'Dua Kelinci'    WHERE id = 'p19' AND brand = '';
UPDATE public.products SET brand = 'Tango'          WHERE id = 'p20' AND brand = '';
UPDATE public.products SET brand = 'Piattos'        WHERE id = 'p21' AND brand = '';
UPDATE public.products SET brand = 'Lays'           WHERE id = 'p46' AND brand = '';
UPDATE public.products SET brand = 'Roma'           WHERE id = 'p47' AND brand = '';

-- Minuman (c2)
UPDATE public.products SET brand = 'Teh Pucuk'      WHERE id = 'p5'  AND brand = '';
UPDATE public.products SET brand = 'Aqua'           WHERE id = 'p22' AND brand = '';
UPDATE public.products SET brand = 'Pocari Sweat'   WHERE id = 'p23' AND brand = '';
UPDATE public.products SET brand = 'Good Day'       WHERE id = 'p24' AND brand = '';
UPDATE public.products SET brand = 'Floridina'      WHERE id = 'p25' AND brand = '';
UPDATE public.products SET brand = 'Coca-Cola'      WHERE id = 'p26' AND brand = '';
UPDATE public.products SET brand = 'Frisian Flag'   WHERE id = 'p27' AND brand = '';
UPDATE public.products SET brand = 'Es Teh'         WHERE id = 'p28' AND brand = '';
UPDATE public.products SET brand = 'Bear Brand'     WHERE id = 'p48' AND brand = '';
UPDATE public.products SET brand = 'Yakult'         WHERE id = 'p49' AND brand = '';

-- Kebutuhan Rumah (c4)
UPDATE public.products SET brand = 'Rinso'          WHERE id = 'p6'  AND brand = '';
UPDATE public.products SET brand = 'Sunlight'       WHERE id = 'p29' AND brand = '';
UPDATE public.products SET brand = 'Baygon'         WHERE id = 'p30' AND brand = '';
UPDATE public.products SET brand = 'Paseo'          WHERE id = 'p31' AND brand = '';
UPDATE public.products SET brand = 'Wipol'          WHERE id = 'p32' AND brand = '';
UPDATE public.products SET brand = 'Lokal'          WHERE id = 'p33' AND brand = '';
UPDATE public.products SET brand = 'SoKlin'         WHERE id = 'p34' AND brand = '';
UPDATE public.products SET brand = 'Mama Lemon'     WHERE id = 'p35' AND brand = '';
UPDATE public.products SET brand = 'HIT'            WHERE id = 'p50' AND brand = '';
UPDATE public.products SET brand = 'Molto'          WHERE id = 'p51' AND brand = '';

-- Perawatan Diri (c5)
UPDATE public.products SET brand = 'Pepsodent'      WHERE id = 'p7'  AND brand = '';
UPDATE public.products SET brand = 'Lifebuoy'       WHERE id = 'p36' AND brand = '';
UPDATE public.products SET brand = 'Clear'          WHERE id = 'p37' AND brand = '';
UPDATE public.products SET brand = 'Rexona'         WHERE id = 'p38' AND brand = '';
UPDATE public.products SET brand = 'Vaseline'       WHERE id = 'p39' AND brand = '';
UPDATE public.products SET brand = 'Nivea'          WHERE id = 'p40' AND brand = '';
UPDATE public.products SET brand = 'Charm'          WHERE id = 'p41' AND brand = '';
UPDATE public.products SET brand = 'Garnier'        WHERE id = 'p42' AND brand = '';
UPDATE public.products SET brand = 'Biore'          WHERE id = 'p52' AND brand = '';
UPDATE public.products SET brand = 'Pepsodent'      WHERE id = 'p53' AND brand = '';
