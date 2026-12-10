-- ============================================================
-- Mayo Mart - Auth & Order History Migration
-- Jalankan script ini di Supabase Dashboard > SQL Editor
-- Aman dijalankan pada database yang sudah memiliki tabel orders & order_items
-- ============================================================

-- 1. Pastikan tabel orders & order_items sudah ada (jika belum pernah menjalankan orders.sql)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  price_at_time integer not null check (price_at_time >= 0),
  created_at timestamptz not null default now()
);

-- 2. Tambahkan kolom relasi user & metadata transaksi pada public.orders
alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists user_email text,
  add column if not exists total_savings integer not null default 0 check (total_savings >= 0),
  add column if not exists shipping_cost integer not null default 0 check (shipping_cost >= 0),
  add column if not exists payment_method text not null default 'qris',
  add column if not exists shipping_method text not null default 'instant';

-- 3. Tambahkan kolom pendukung histori subsidi silang & produk pada public.order_items
alter table public.order_items
  add column if not exists original_price_at_time integer check (original_price_at_time >= 0),
  add column if not exists weight_or_size text,
  add column if not exists image_url text;

-- 4. Index untuk mempercepat query Riwayat Pesanan per user (terbaru ke terlama)
create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

-- 5. Row Level Security (RLS) ketat berbasis pengguna yang login (auth.uid())
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Hapus policy publik lama (pre-auth)
drop policy if exists "Public can insert orders" on public.orders;
drop policy if exists "Public can read their own order" on public.orders;
drop policy if exists "Public can insert order items" on public.order_items;
drop policy if exists "Public can read their own order items" on public.order_items;

-- Hapus policy auth jika script dijalankan ulang (idempotent)
drop policy if exists "Authenticated users can insert own orders" on public.orders;
drop policy if exists "Authenticated users can read own orders" on public.orders;
drop policy if exists "Authenticated users can insert own order items" on public.order_items;
drop policy if exists "Authenticated users can read own order items" on public.order_items;

-- Policy orders: hanya user login yang bisa membuat & melihat pesanannya sendiri
create policy "Authenticated users can insert own orders"
  on public.orders for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated users can read own orders"
  on public.orders for select
  to authenticated
  using (auth.uid() = user_id);

-- Policy order_items: hanya bisa insert & select item milik order dengan user_id = auth.uid()
create policy "Authenticated users can insert own order items"
  on public.order_items for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

create policy "Authenticated users can read own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );
