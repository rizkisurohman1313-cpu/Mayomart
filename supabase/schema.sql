-- ============================================================
-- Mayo Mart - Supabase schema
-- Jalankan di Supabase Dashboard > SQL Editor (sebelum seed.sql)
-- ============================================================

create table if not exists public.categories (
  id         text primary key,
  name       text not null,
  icon_name  text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id                 text primary key,
  name               text not null,
  category_id        text not null references public.categories(id) on delete cascade,
  price              integer not null check (price >= 0),
  weight_or_size     text not null,
  image_url          text not null,
  stock              integer not null default 0 check (stock >= 0),
  description        text not null default '',
  tier               text check (tier in ('essential', 'premium')),
  original_price     integer check (original_price >= 0),
  ai_adjusted_price  integer check (ai_adjusted_price >= 0),
  is_subsidized      boolean not null default false,
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_name_idx on public.products (lower(name));

-- ------------------------------------------------------------
-- Row Level Security: katalog boleh dibaca publik, tidak boleh
-- ditulis oleh anon key (tulis hanya lewat dashboard / service role).
-- ------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products   enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);
