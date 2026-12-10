import { categoriesData, productsData } from '../data/mockData';
import { PRODUCT_IMAGE_MAP } from '../data/productImages';
import { supabase } from '../lib/supabase';
import type { Product, Category, Order, OrderItem, OrderStatus, CartItem } from '../types';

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
  sku?: string | null;
  brand?: string | null;
  discount_price?: number | null;
  is_promo?: boolean;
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
  imageUrl: PRODUCT_IMAGE_MAP[r.id] ?? r.image_url,
  stock: r.stock,
  description: r.description,
  tier: r.tier ?? undefined,
  originalPrice: r.original_price ?? undefined,
  aiAdjustedPrice: r.ai_adjusted_price ?? undefined,
  isSubsidized: r.is_subsidized,
  sku: r.sku ?? undefined,
  brand: r.brand ?? undefined,
  discountPrice: r.discount_price ?? undefined,
  isPromo: r.is_promo,
});

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  iconName: r.icon_name,
});

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  price_at_time: number;
  original_price_at_time?: number | null;
  weight_or_size?: string | null;
  image_url?: string | null;
}

interface OrderRow {
  id: string;
  user_id?: string | null;
  user_email?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total_amount: number;
  total_savings?: number | null;
  shipping_cost?: number | null;
  payment_method?: string | null;
  shipping_method?: string | null;
  status: OrderStatus;
  created_at: string;
  order_items?: OrderItemRow[] | null;
}

const toOrderItem = (r: OrderItemRow): OrderItem => ({
  id: r.id,
  orderId: r.order_id,
  productId: r.product_id,
  productName: r.product_name,
  quantity: r.quantity,
  priceAtTime: r.price_at_time,
  originalPriceAtTime: r.original_price_at_time ?? undefined,
  weightOrSize: r.weight_or_size ?? undefined,
  imageUrl: PRODUCT_IMAGE_MAP[r.product_id] ?? r.image_url ?? undefined,
});

const toOrder = (r: OrderRow): Order => ({
  id: r.id,
  userId: r.user_id ?? undefined,
  userEmail: r.user_email ?? undefined,
  customerName: r.customer_name,
  customerPhone: r.customer_phone,
  customerAddress: r.customer_address,
  totalAmount: r.total_amount,
  totalSavings: r.total_savings ?? 0,
  shippingCost: r.shipping_cost ?? 0,
  paymentMethod: r.payment_method ?? undefined,
  shippingMethod: r.shipping_method ?? undefined,
  status: r.status,
  createdAt: r.created_at,
  items: (r.order_items ?? []).map(toOrderItem),
});

function isMissingColumnError(message: string, code?: string): boolean {
  const lower = message.toLowerCase();
  return (
    code === 'PGRST204' ||
    code === '42703' ||
    (lower.includes('column') && (lower.includes('does not exist') || lower.includes('schema cache')))
  );
}

const LOCAL_ORDERS_PREFIX = 'mayomart_orders_v1_';

function loadLocalOrders(userId: string): Order[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_ORDERS_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function saveLocalOrder(userId: string, order: Order): void {
  try {
    const existing = loadLocalOrders(userId);
    localStorage.setItem(`${LOCAL_ORDERS_PREFIX}${userId}`, JSON.stringify([order, ...existing]));
  } catch {
    // Ignore storage quota errors
  }
}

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
    },

    getPaginated: async (params: {
      page: number;
      pageSize: number;
      categoryId?: string;
      search?: string;
    }): Promise<{ products: Product[]; totalCount: number }> => {
      const { page, pageSize, categoryId, search } = params;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      if (!supabase) {
        await delay(300);
        let filtered = [...productsData];
        if (categoryId) {
          filtered = filtered.filter(p => p.categoryId === categoryId);
        }
        if (search) {
          const lowerSearch = search.toLowerCase();
          filtered = filtered.filter(p => p.name.toLowerCase().includes(lowerSearch));
        }
        const totalCount = filtered.length;
        const products = filtered.slice(from, to + 1);
        return { products, totalCount };
      }

      const client = supabase;
      try {
        const fetchPaginated = async () => {
          let query = client
            .from('products')
            .select(PRODUCT_COLUMNS, { count: 'exact' })
            .order('sort_order');

          if (categoryId) {
            query = query.eq('category_id', categoryId);
          }
          if (search) {
            const safe = search.replace(/[%_\\]/g, '\\$&');
            query = query.ilike('name', `%${safe}%`);
          }

          query = query.range(from, to);

          const { data, error, count } = await query;
          if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
          const products = ((data ?? []) as unknown as ProductRow[]).map(toProduct);
          return { products, totalCount: count ?? 0 };
        };

        return await withTimeout(fetchPaginated());
      } catch (err) {
        console.warn('Gagal memuat produk paginasi dari Supabase, fallback ke mock data:', err);
        let filtered = [...productsData];
        if (categoryId) {
          filtered = filtered.filter(p => p.categoryId === categoryId);
        }
        if (search) {
          const lowerSearch = search.toLowerCase();
          filtered = filtered.filter(p => p.name.toLowerCase().includes(lowerSearch));
        }
        const totalCount = filtered.length;
        const products = filtered.slice(from, to + 1);
        return { products, totalCount };
      }
    },

    bulkUpsert: async (
      products: Partial<Product>[]
    ): Promise<{ inserted: number; errors: string[] }> => {
      if (!supabase) {
        await delay(500);
        return { inserted: products.length, errors: [] };
      }

      const rows = products.map(p => ({
        ...(p.id !== undefined && { id: p.id }),
        ...(p.name !== undefined && { name: p.name }),
        ...(p.categoryId !== undefined && { category_id: p.categoryId }),
        ...(p.price !== undefined && { price: p.price }),
        ...(p.weightOrSize !== undefined && { weight_or_size: p.weightOrSize }),
        ...(p.imageUrl !== undefined && { image_url: p.imageUrl }),
        ...(p.stock !== undefined && { stock: p.stock }),
        ...(p.description !== undefined && { description: p.description }),
        ...(p.tier !== undefined && { tier: p.tier }),
        ...(p.originalPrice !== undefined && { original_price: p.originalPrice }),
        ...(p.aiAdjustedPrice !== undefined && { ai_adjusted_price: p.aiAdjustedPrice }),
        ...(p.isSubsidized !== undefined && { is_subsidized: p.isSubsidized }),
        ...(p.sku !== undefined && { sku: p.sku }),
        ...(p.brand !== undefined && { brand: p.brand }),
        ...(p.discountPrice !== undefined && { discount_price: p.discountPrice }),
        ...(p.isPromo !== undefined && { is_promo: p.isPromo }),
      }));

      const errors: string[] = [];
      let inserted = 0;

      // Batch in chunks of 100
      const CHUNK_SIZE = 100;
      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunk = rows.slice(i, i + CHUNK_SIZE);
        try {
          const { error, count } = await supabase
            .from('products')
            .upsert(chunk, { onConflict: 'sku', count: 'exact' })
            .select('id');

          if (error) {
            errors.push(`Batch ${Math.floor(i / CHUNK_SIZE) + 1}: ${error.message}`);
          } else {
            inserted += count ?? chunk.length;
          }
        } catch (err) {
          errors.push(
            `Batch ${Math.floor(i / CHUNK_SIZE) + 1}: ${err instanceof Error ? err.message : String(err)}`
          );
        }
      }

      return { inserted, errors };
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
      orderData: Omit<Order, 'id' | 'status' | 'createdAt' | 'items'>,
      items: CartItem[]
    ): Promise<string> => {
      if (!orderData.userId) {
        throw new Error('Silakan masuk atau daftar akun terlebih dahulu sebelum checkout.');
      }

      const computedStatus: OrderStatus = orderData.paymentMethod === 'cod' ? 'pending' : 'paid';
      const nowIso = new Date().toISOString();

      const buildLocalOrder = (id: string): Order => ({
        id,
        userId: orderData.userId,
        userEmail: orderData.userEmail,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        customerAddress: orderData.customerAddress,
        totalAmount: orderData.totalAmount,
        totalSavings: orderData.totalSavings ?? 0,
        shippingCost: orderData.shippingCost ?? 0,
        paymentMethod: orderData.paymentMethod ?? 'qris',
        shippingMethod: orderData.shippingMethod ?? 'instant',
        status: computedStatus,
        createdAt: nowIso,
        items: items.map((item) => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          priceAtTime: item.price,
          originalPriceAtTime: item.originalPrice ?? item.price,
          weightOrSize: item.weightOrSize,
          imageUrl: item.imageUrl,
        })),
      });

      if (!supabase) {
        await delay(400);
        const mockId = `MM-${Date.now().toString(36).toUpperCase()}`;
        saveLocalOrder(orderData.userId, buildLocalOrder(mockId));
        return mockId;
      }

      const client = supabase;

      const createOrder = async (): Promise<string> => {
        // 1. Primary insert with authenticated user_id & metadata columns
        const { data: orderResponse, error: orderError } = await client
          .from('orders')
          .insert([
            {
              user_id: orderData.userId,
              user_email: orderData.userEmail ?? null,
              customer_name: orderData.customerName,
              customer_phone: orderData.customerPhone,
              customer_address: orderData.customerAddress,
              total_amount: orderData.totalAmount,
              total_savings: orderData.totalSavings ?? 0,
              shipping_cost: orderData.shippingCost ?? 0,
              payment_method: orderData.paymentMethod ?? 'qris',
              shipping_method: orderData.shippingMethod ?? 'instant',
              status: computedStatus,
            },
          ])
          .select('id')
          .single();

        let orderId: string;
        let usedLegacySchema = false;

        if (orderError) {
          if (isMissingColumnError(orderError.message, orderError.code)) {
            // Fallback if auth-orders-migration.sql has not been applied yet
            usedLegacySchema = true;
            const { data: legacyOrder, error: legacyError } = await client
              .from('orders')
              .insert([
                {
                  customer_name: orderData.customerName,
                  customer_phone: orderData.customerPhone,
                  customer_address: orderData.customerAddress,
                  total_amount: orderData.totalAmount,
                  status: computedStatus,
                },
              ])
              .select('id')
              .single();

            if (legacyError || !legacyOrder) {
              throw new Error(`Gagal membuat pesanan: ${legacyError?.message ?? orderError.message}`);
            }
            orderId = String((legacyOrder as { id: string }).id);
          } else {
            throw new Error(`Gagal membuat pesanan: ${orderError.message}`);
          }
        } else {
          orderId = String((orderResponse as { id: string }).id);
        }

        // 2. Insert order items
        const enrichedItems = items.map((item) => ({
          order_id: orderId,
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          price_at_time: item.price,
          original_price_at_time: item.originalPrice ?? item.price,
          weight_or_size: item.weightOrSize,
          image_url: item.imageUrl,
        }));

        const { error: itemsError } = await client.from('order_items').insert(
          usedLegacySchema
            ? items.map((item) => ({
                order_id: orderId,
                product_id: item.id,
                product_name: item.name,
                quantity: item.quantity,
                price_at_time: item.price,
              }))
            : enrichedItems
        );

        if (itemsError) {
          if (!usedLegacySchema && isMissingColumnError(itemsError.message, itemsError.code)) {
            const { error: legacyItemsErr } = await client.from('order_items').insert(
              items.map((item) => ({
                order_id: orderId,
                product_id: item.id,
                product_name: item.name,
                quantity: item.quantity,
                price_at_time: item.price,
              }))
            );
            if (legacyItemsErr) {
              throw new Error(`Gagal menyimpan detail pesanan: ${legacyItemsErr.message}`);
            }
          } else {
            throw new Error(`Gagal menyimpan detail pesanan: ${itemsError.message}`);
          }
        }

        if (usedLegacySchema && orderData.userId) {
          saveLocalOrder(orderData.userId, buildLocalOrder(orderId));
        }

        return orderId;
      };

      return await withTimeout(createOrder(), 8000);
    },

    getByUser: async (userId: string): Promise<Order[]> => {
      if (!userId) return [];

      if (!supabase) {
        await delay(250);
        return loadLocalOrders(userId);
      }

      const client = supabase;

      const fetchUserOrders = async (): Promise<Order[]> => {
        const { data, error } = await client
          .from('orders')
          .select('*, order_items(*)')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) {
          if (isMissingColumnError(error.message, error.code)) {
            const localFallback = loadLocalOrders(userId);
            if (localFallback.length > 0) {
              return localFallback;
            }
            throw new Error(
              'Skema database belum diperbarui dengan kolom user_id. Silakan jalankan supabase/auth-orders-migration.sql di Supabase SQL Editor.'
            );
          }
          throw new Error(`Gagal memuat riwayat pesanan: ${error.message}`);
        }

        const dbOrders = ((data ?? []) as unknown as OrderRow[]).map(toOrder);
        const localFallback = loadLocalOrders(userId);
        if (localFallback.length === 0) {
          return dbOrders;
        }

        const seenIds = new Set(dbOrders.map((o) => o.id));
        const merged = [...dbOrders, ...localFallback.filter((o) => !seenIds.has(o.id))];
        return merged.sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return timeB - timeA;
        });
      };

      return await withTimeout(fetchUserOrders(), 6000);
    },
  },
  chatbot: {
    // This is a placeholder for the future RAG backend API
    sendMessage: async (message: string, _contextPayload: unknown): Promise<string> => {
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
