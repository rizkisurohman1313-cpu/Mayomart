# Setup Supabase – Mayo Mart

1. Buka https://supabase.com/dashboard → **New project** (catat password DB, pilih region Singapore).
2. Buka **SQL Editor** → **New query**, lalu jalankan berurutan:
   1. isi `supabase/schema.sql` (membuat tabel `categories` & `products` + RLS baca-publik)
   2. isi `supabase/seed.sql` (5 kategori + 53 produk dengan path gambar lokal `/images/...`)
   3. isi `supabase/orders.sql` (membuat tabel `orders` & `order_items` + relasi `auth.users` & RLS per-user)
   - *Jika database sudah memiliki `orders.sql` versi lama:* cukup jalankan `supabase/auth-orders-migration.sql`.
3. Buka **Authentication → Providers → Email**:
   - Pastikan **Enable Email provider** aktif.
   - Untuk kemudahan testing/demo tanpa harus membuka link verifikasi email, matikan opsi **Confirm email** lalu klik **Save**.
4. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**.
5. Di folder `client/`, salin `.env.example` menjadi `.env` dan isi:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
6. Restart `npm run dev`.

Jika `.env` belum diisi, aplikasi otomatis memakai mock data & simulasi lokal.

Mengubah data produk di `client/src/data/mockData.ts`? Jalankan `npm run seed:generate` di folder `client/` untuk membuat ulang `seed.sql`.
