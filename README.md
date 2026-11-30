# 🛒 Mayo Mart — Smart Minimarket Web App

Aplikasi web minimarket modern berbasis **React + TypeScript + Vite + Tailwind CSS** dan **Supabase**, dilengkapi sistem **AI Dynamic Pricing & Subsidi Sembako** serta chatbot asisten belanja **MayoBot**.

## 📁 Struktur Project

```text
minimarket/
├── client/                 # Frontend React + TypeScript + Vite
│   ├── public/             # Aset publik (termasuk qris.jpg)
│   ├── scripts/            # Script generator SQL seed dari mockData
│   ├── src/
│   │   ├── components/     # Komponen UI (Navbar, Hero, ProductGrid, CartSidebar, CheckoutModal, MayoBot, dll.)
│   │   ├── context/        # State management keranjang & filter (CartContext)
│   │   ├── data/           # Data lokal / fallback (mockData.ts)
│   │   ├── lib/            # Konfigurasi koneksi Supabase
│   │   ├── services/       # API service & AI Pricing Engine
│   │   └── types/          # TypeScript interfaces
│   └── .env.example        # Contoh konfigurasi environment
└── supabase/               # Skema database & data awal Supabase
    ├── schema.sql          # Tabel categories & products + RLS
    ├── seed.sql            # Data awal 5 kategori & 53 produk
    ├── orders.sql          # Tabel orders & order_items untuk checkout
    └── README.md           # Panduan setup Supabase
```

## 🚀 Cara Menjalankan Project (Untuk Kolaborator)

### 1. Clone & Install Dependencies
Masuk ke direktori `client` dan install paket yang dibutuhkan:
```bash
cd client
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin file `.env.example` menjadi `.env` di dalam folder `client/`:
```bash
cp .env.example .env
```
Isi dengan kredensial Supabase project kamu:
```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
```
> **Catatan:** Jika `.env` belum diisi atau koneksi Supabase tidak tersedia, aplikasi akan **otomatis berjalan menggunakan mock data lokal** (`client/src/data/mockData.ts`) tanpa error.

### 3. Setup Database Supabase (Opsional jika menggunakan DB baru)
Buka **SQL Editor** di dashboard Supabase, lalu jalankan file SQL di folder `supabase/` secara berurutan:
1. `supabase/schema.sql`
2. `supabase/seed.sql`
3. `supabase/orders.sql`

### 4. Jalankan Development Server
```bash
cd client
npm run dev
```

### 5. Build & Lint
```bash
cd client
npm run build
npm run lint
```

