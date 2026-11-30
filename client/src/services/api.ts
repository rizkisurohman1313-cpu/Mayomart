import { categoriesData, productsData } from '../data/mockData';
import { supabase } from '../lib/supabase';
import type { Product, Category, Order, CartItem } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ─── Row mappers (snake_case DB -> camelCase app types) ───────────────
interface ProductRow {
  id: string;
  name: string;
  category_id: string;
  price: number;
  weight_or_size: string;
  image_url: string;
  stock: number;
  description: string;
  tier: 'essential' | 'premium' | null;
  original_price: number | null;
  ai_adjusted_price: number | null;
  is_subsidized: boolean;
}

interface CategoryRow {
  id: string;
  name: string;
  icon_name: string;
}

const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  name: r.name,
  categoryId: r.category_id,
  price: r.price,
  weightOrSize: r.weight_or_size,
  imageUrl: r.image_url,
  stock: r.stock,
  description: r.description,
  tier: r.tier ?? undefined,
  originalPrice: r.original_price ?? undefined,
  aiAdjustedPrice: r.ai_adjusted_price ?? undefined,
  isSubsidized: r.is_subsidized,
});

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  iconName: r.icon_name,
});

const PRODUCT_COLUMNS =
  'id, name, category_id, price, weight_or_size, image_url, stock, description, tier, original_price, ai_adjusted_price, is_subsidized';

async function fetchProducts(apply?: (q: any) => any): Promise<Product[]> {
  const base = supabase!.from('products').select(PRODUCT_COLUMNS).order('sort_order');
  const { data, error } = await (apply ? apply(base) : base);
  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return ((data ?? []) as unknown as ProductRow[]).map(toProduct);
}

const TIMEOUT_MS = 2500;

function withTimeout<T>(promise: Promise<T>, ms: number = TIMEOUT_MS): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Koneksi Supabase timeout (${ms}ms)`)), ms)
    ),
  ]);
}

export const api = {
  products: {
    getAll: async (): Promise<Product[]> => {
      if (!supabase) {
        await delay(300);
        return productsData;
      }
      try {
        const prods = await withTimeout(fetchProducts());
        if (!prods || prods.length === 0) {
          console.warn('Produk dari Supabase kosong, fallback ke mock data.');
          return productsData;
        }
        return prods;
      } catch (err) {
        console.warn('Gagal memuat produk dari Supabase, fallback ke mock data:', err);
        return productsData;
      }
    },
    getByCategory: async (categoryId: string): Promise<Product[]> => {
      if (!supabase) {
        await delay(300);
        return productsData.filter(p => p.categoryId === categoryId);
      }
      try {
        const prods = await withTimeout(fetchProducts(q => q.eq('category_id', categoryId)));
        if (!prods || prods.length === 0) {
          return productsData.filter(p => p.categoryId === categoryId);
        }
        return prods;
      } catch (err) {
        console.warn('Gagal memuat kategori dari Supabase, fallback ke mock data:', err);
        return productsData.filter(p => p.categoryId === categoryId);
      }
    },
    search: async (query: string): Promise<Product[]> => {
      if (!supabase) {
        await delay(200);
        const lowerQuery = query.toLowerCase();
        return productsData.filter(p => p.name.toLowerCase().includes(lowerQuery));
      }
      try {
        const safe = query.replace(/[%_\\]/g, '\\$&');
        return await withTimeout(fetchProducts(q => q.ilike('name', `%${safe}%`)));
      } catch (err) {
        console.warn('Gagal pencarian Supabase, fallback ke mock data:', err);
        const lowerQuery = query.toLowerCase();
        return productsData.filter(p => p.name.toLowerCase().includes(lowerQuery));
      }
    }
  },
  categories: {
    getAll: async (): Promise<Category[]> => {
      if (!supabase) {
        await delay(300);
        return categoriesData;
      }
      const client = supabase;
      try {
        const fetchCats = async () => {
          const { data, error } = await client
            .from('categories')
            .select('id, name, icon_name')
            .order('sort_order');
          if (error) throw new Error(`Gagal memuat kategori: ${error.message}`);
          return ((data ?? []) as CategoryRow[]).map(toCategory);
        };
        const cats = await withTimeout(fetchCats());
        if (!cats || cats.length === 0) {
          console.warn('Kategori dari Supabase kosong, fallback ke mock data.');
          return categoriesData;
        }
        return cats;
      } catch (err) {
        console.warn('Gagal memuat kategori dari Supabase, fallback ke mock data:', err);
        return categoriesData;
      }
    }
  },
  orders: {
    create: async (
      orderData: Omit<Order, 'id' | 'status' | 'createdAt'>,
      items: CartItem[]
    ): Promise<string> => {
      if (!supabase) {
        await delay(500);
        return `mock-order-${Date.now()}`;
      }
      const client = supabase;

      try {
        const createOrder = async () => {
          // 1. Insert order
          const { data: orderResponse, error: orderError } = await client
            .from('orders')
            .insert([{
              customer_name: orderData.customerName,
              customer_phone: orderData.customerPhone,
              customer_address: orderData.customerAddress,
              total_amount: orderData.totalAmount,
            }])
            .select('id')
            .single();

          if (orderError) throw new Error(`Gagal membuat pesanan: ${orderError.message}`);
          const orderId = orderResponse.id;

          // 2. Insert order items
          const orderItems = items.map(item => ({
            order_id: orderId,
            product_id: item.id,
            product_name: item.name,
            quantity: item.quantity,
            price_at_time: item.price,
          }));

          const { error: itemsError } = await client
            .from('order_items')
            .insert(orderItems);

          if (itemsError) throw new Error(`Gagal menyimpan detail pesanan: ${itemsError.message}`);

          return orderId;
        };

        return await withTimeout(createOrder(), 5000);
      } catch (err) {
        console.warn('Gagal menyimpan pesanan ke Supabase, dialihkan ke mode lokal:', err);
        return `offline-order-${Date.now()}`;
      }
    }
  },
  chatbot: {
    // This is a placeholder for the future RAG backend API
    sendMessage: async (message: string, _contextPayload: any): Promise<string> => {
      await delay(1000); // Simulate processing time
      
      const lowerMsg = message.toLowerCase();
      if (lowerMsg.includes('resep') || lowerMsg.includes('masak')) {
         return "Tentu Kak! Untuk memasak itu, Kakak butuh beberapa bahan seperti bawang, minyak, dan bumbu pelengkap. Mayo sudah siapkan daftarnya, mau langsung dimasukkan ke keranjang? 🛒";
      }
      if (lowerMsg.includes('stok') || lowerMsg.includes('habis')) {
        return "Sebentar Mayo cek ya Kak... Untuk produk tersebut stoknya sedang menipis, tapi masih ada beberapa alternatif yang bisa Kakak pilih. 📦";
      }
      if (lowerMsg.includes('komplain') || lowerMsg.includes('rusak')) {
        return "Mayo mohon maaf sekali atas ketidaknyamanannya Kak 🙏. Untuk produk rusak, Kakak bisa mengajukan retur dalam 1x24 jam dengan menyertakan foto/video unboxing. Ada yang bisa Mayo bantu laporkan sekarang?";
      }

      return "Terima kasih informasinya Kak! Ada lagi yang ingin ditanyakan seputar produk atau promo di Mayo Mart hari ini? ✨";
    }
  }
};
