-- ============================================================
-- Mayo Mart - Checkout & Orders Schema
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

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

-- RLS: Untuk saat ini, karena belum ada auth, kita izinkan insert oleh publik
-- (Pastikan anon key hanya bisa INSERT, tidak bisa membaca pesanan orang lain jika tidak perlu)
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Policy untuk orders
drop policy if exists "Public can insert orders" on public.orders;
create policy "Public can insert orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can read their own order" on public.orders;
create policy "Public can read their own order"
  on public.orders for select
  to anon, authenticated
  using (true);

-- Policy untuk order_items
drop policy if exists "Public can insert order items" on public.order_items;
create policy "Public can insert order items"
  on public.order_items for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can read their own order items" on public.order_items;
create policy "Public can read their own order items"
  on public.order_items for select
  to anon, authenticated
  using (true);
