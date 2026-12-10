import type {
  CartItem,
  ChatActionType,
  ChatBundleSummary,
  Product,
} from '../types';

export interface MayoAssistantContext {
  products: Product[];
  cartItems: CartItem[];
  cartTotal: number;
  cartSavings: number;
  cartCount: number;
  isAuthenticated: boolean;
  userName?: string;
}

export interface MayoAssistantReply {
  text: string;
  recommendedProducts?: Product[];
  bundleSummary?: ChatBundleSummary;
  suggestedPrompts?: string[];
  actionType?: ChatActionType;
}

export const DEFAULT_QUICK_PROMPTS: string[] = [
  'Promo Hari Ini 🏷️',
  'Rekomendasi Minuman 🥤',
  'Paket Sembako Hemat 🌾',
  'Belanja 50 Ribu 💰',
  'Cek Keranjang Saya 🛒',
];

const CATEGORY_LABELS: Record<string, string> = {
  c1: 'Makanan Ringan & Camilan',
  c2: 'Minuman Segar',
  c3: 'Sembako & Kebutuhan Dapur',
  c4: 'Kebutuhan Rumah Tangga',
  c5: 'Perawatan Diri',
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  c1: [
    'makanan ringan',
    'cemilan',
    'camilan',
    'snack',
    'jajan',
    'jajanan',
    'ngemil',
    'keripik',
    'chips',
    'biskuit',
    'wafer',
    'roti',
    'cokelat',
    'coklat',
    'kacang',
  ],
  c2: [
    'minuman',
    'minum',
    'haus',
    'segar',
    'seger',
    'dingin',
    'teh',
    'kopi',
    'ngopi',
    'cappuccino',
    'air',
    'mineral',
    'isotonik',
    'soda',
    'jeruk',
    'probiotik',
    'kental manis',
  ],
  c3: [
    'sembako',
    'dapur',
    'masak',
    'bahan pokok',
    'kebutuhan pokok',
    'bumbu',
    'goreng',
    'beras',
    'nasi',
    'minyak',
    'gula',
    'tepung',
    'terigu',
    'mie',
    'mi instan',
    'telur',
    'telor',
    'kecap',
    'garam',
    'bawang',
    'cabe',
    'cabai',
    'pedas',
    'sambal',
    'margarin',
    'mentega',
  ],
  c4: [
    'kebutuhan rumah',
    'rumah tangga',
    'kebersihan',
    'bersih',
    'cuci',
    'nyuci',
    'laundry',
    'deterjen',
    'detergen',
    'piring',
    'lantai',
    'pel',
    'tisu',
    'tissue',
    'nyamuk',
    'serangga',
    'pewangi',
    'pelembut',
    'plastik',
    'kresek',
  ],
  c5: [
    'perawatan diri',
    'perawatan',
    'mandi',
    'toiletries',
    'skincare',
    'wajah',
    'kulit',
    'gigi',
    'odol',
    'pasta gigi',
    'sikat gigi',
    'sampo',
    'shampoo',
    'keramas',
    'deodoran',
    'deodorant',
    'lotion',
    'handbody',
    'sunblock',
    'sunscreen',
    'pembalut',
    'masker',
  ],
};

/**
 * Sinonim kata sehari-hari ke kata kunci nama produk di katalog MayoMart
 */
const PRODUCT_SYNONYMS: Record<string, string[]> = {
  odol: ['pepsodent', 'pasta gigi'],
  'pasta gigi': ['pepsodent'],
  'sikat gigi': ['sikat gigi', 'pepsodent'],
  coklat: ['cokelat', 'silverqueen', 'oreo', 'wafer'],
  cokelat: ['cokelat', 'silverqueen'],
  cabe: ['cabe', 'cabai'],
  cabai: ['cabe'],
  telor: ['telur'],
  mi: ['mie', 'indomie', 'sedaap'],
  mie: ['mie', 'indomie', 'sedaap'],
  ramen: ['indomie', 'mie sedaap'],
  sampo: ['shampoo', 'clear'],
  keramas: ['shampoo', 'clear'],
  tisu: ['tisu', 'paseo'],
  tissue: ['tisu', 'paseo'],
  'air putih': ['aqua', 'air mineral'],
  mineral: ['aqua'],
  haus: ['teh pucuk', 'aqua', 'pocari', 'floridina', 'coca-cola', 'es teh'],
  ngopi: ['good day', 'cappuccino'],
  kopi: ['good day', 'cappuccino'],
  susu: ['susu', 'ultra milk', 'frisian flag', 'bear brand'],
  mentega: ['margarin', 'blue band'],
  detergen: ['rinso', 'deterjen'],
  deterjen: ['rinso'],
  nyuci: ['rinso', 'soklin', 'molto'],
  pel: ['wipol', 'pembersih lantai'],
  nyamuk: ['baygon', 'hit'],
  handbody: ['vaseline', 'lotion'],
  sunscreen: ['sunblock', 'nivea'],
  spf: ['sunblock', 'nivea'],
  sarapan: ['sari roti', 'blue band', 'susu ultra', 'telur', 'good day'],
  'nasi goreng': ['beras', 'telur', 'kecap', 'bawang merah', 'cabe merah', 'minyak goreng'],
};

const STOP_WORDS = new Set([
  'ada',
  'apa',
  'apakah',
  'aja',
  'saja',
  'yang',
  'untuk',
  'buat',
  'dong',
  'kak',
  'min',
  'mayo',
  'tolong',
  'cari',
  'carikan',
  'mau',
  'beli',
  'pesan',
  'lihat',
  'cek',
  'rekomendasi',
  'rekomendasikan',
  'saran',
  'produk',
  'barang',
  'harga',
  'harganya',
  'berapa',
  'stok',
  'stoknya',
  'tersedia',
  'jual',
  'punya',
  'di',
  'ke',
  'dari',
  'dan',
  'atau',
  'dengan',
  'bawah',
  'atas',
  'sekitar',
  'kurang',
  'lebih',
  'maksimal',
  'maks',
  'budget',
  'uang',
  'duit',
  'modal',
  'belanja',
  'paket',
  'hemat',
  'hari',
  'ini',
  'saya',
  'aku',
  'kami',
  'ya',
  'nih',
  'sih',
  'deh',
  'ribu',
  'rb',
  'rupiah',
  'rp',
]);

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

function getProductSavings(p: Product): number {
  if (p.originalPrice && p.originalPrice > p.price) {
    return p.originalPrice - p.price;
  }
  return 0;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s.,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Mengekstrak nominal budget Rupiah dari kalimat bahasa Indonesia, misalnya:
 * "belanja 50 ribu", "di bawah 30rb", "paket hemat 100.000", "budget Rp 25.000", "20k"
 */
export function parseIndonesianBudget(rawText: string): number | null {
  const lower = rawText.toLowerCase();

  // 1. Format eksplisit dengan satuan ribu / rb / k (cth: 50 ribu, 30rb, 25,5rb, 20k)
  const unitMatch = lower.match(/\b(\d+(?:[.,]\d+)?)\s*(?:ribu|rb|k)\b/);
  if (unitMatch) {
    const num = parseFloat(unitMatch[1].replace(',', '.'));
    if (!Number.isNaN(num) && num > 0 && num <= 10000) {
      return Math.round(num * 1000);
    }
  }

  // 2. Format juta (cth: 1 juta, 1.5jt)
  const jutaMatch = lower.match(/\b(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/);
  if (jutaMatch) {
    const num = parseFloat(jutaMatch[1].replace(',', '.'));
    if (!Number.isNaN(num) && num > 0 && num <= 100) {
      return Math.round(num * 1_000_000);
    }
  }

  // 3. Format diawali Rp / IDR (cth: Rp 50.000, rp50000)
  const rpMatch = lower.match(/\b(?:rp|idr)\.?\s*(\d{1,3}(?:[.,]\d{3})+|\d{4,7})\b/);
  if (rpMatch) {
    const digits = parseInt(rpMatch[1].replace(/[.,]/g, ''), 10);
    if (!Number.isNaN(digits) && digits >= 1000) {
      return digits;
    }
  }

  // 4. Angka ribuan bertitik atau >= 5000 yang disertai konteks belanja/budget
  const hasBudgetContext =
    /\b(budget|bawah|maksimal|maks|modal|uang|duit|belanja|paket|hemat|cukup|dapet|dapat)\b/.test(
      lower
    );
  if (hasBudgetContext) {
    const formattedMatch = lower.match(/\b(\d{1,3}(?:\.\d{3})+|\d{4,7})\b/);
    if (formattedMatch) {
      const digits = parseInt(formattedMatch[1].replace(/\./g, ''), 10);
      if (!Number.isNaN(digits) && digits >= 3000) {
        return digits;
      }
    }
  }

  return null;
}

function detectCategories(normalizedQuery: string): string[] {
  const matched: { id: string; hits: number }[] = [];

  for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let hits = 0;
    for (const kw of keywords) {
      if (normalizedQuery.includes(kw)) {
        hits += kw.includes(' ') ? 2 : 1;
      }
    }
    if (hits > 0) {
      matched.push({ id: catId, hits });
    }
  }

  return matched.sort((a, b) => b.hits - a.hits).map((m) => m.id);
}

function scoreProductsForQuery(query: string, products: Product[]): { product: Product; score: number }[] {
  const norm = normalizeText(query);
  const detectedCats = detectCategories(norm);
  const rawTokens = norm
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  // Kembangkan token dengan sinonim
  const expandedPhrases = new Set<string>(rawTokens);
  for (const [key, targets] of Object.entries(PRODUCT_SYNONYMS)) {
    if (norm.includes(key)) {
      for (const target of targets) {
        expandedPhrases.add(target);
      }
    }
  }

  return products
    .map((product) => {
      let score = 0;
      const pName = product.name.toLowerCase();
      const pDesc = product.description.toLowerCase();

      // Exact phrase match pada nama produk
      if (norm.length >= 3 && pName.includes(norm)) {
        score += 70;
      }

      for (const phrase of expandedPhrases) {
        if (pName.includes(phrase)) {
          score += phrase.length >= 4 ? 28 : 18;
        } else if (pDesc.includes(phrase)) {
          score += 10;
        }
      }

      // Kecocokan kategori
      const catIndex = detectedCats.indexOf(product.categoryId);
      if (catIndex === 0) {
        score += 16;
      } else if (catIndex > 0) {
        score += 8;
      }

      // Bonus stok tersedia & subsidi saat skor relevan
      if (score > 0) {
        if (product.stock > 0) score += 4;
        if (getProductSavings(product) > 0) score += 3;
      }

      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return getProductSavings(b.product) - getProductSavings(a.product);
    });
}

function buildBudgetBundle(
  budget: number,
  query: string,
  products: Product[]
): MayoAssistantReply {
  const norm = normalizeText(query);
  const inStock = products.filter((p) => p.stock > 0);
  const cheapest = [...inStock].sort((a, b) => a.price - b.price)[0];

  if (!cheapest || budget < cheapest.price) {
    const affordable = [...inStock].sort((a, b) => a.price - b.price).slice(0, 3);
    return {
      text: `Untuk budget ${formatRp(budget)}, saat ini produk termurah di MayoMart mulai dari ${formatRp(
        cheapest ? cheapest.price : 3100
      )} Kak 😊. Berikut pilihan produk paling hemat yang bisa Kakak pilih:`,
      recommendedProducts: affordable,
      suggestedPrompts: ['Belanja 30 Ribu 💰', 'Belanja 50 Ribu 💰', 'Promo Hari Ini 🏷️'],
    };
  }

  const detectedCats = detectCategories(norm);
  const keywordMatches = scoreProductsForQuery(query, inStock);

  // Tentukan kandidat prioritas berdasarkan konteks kategori/kata kunci atau kebutuhan harian seimbang
  let candidates: Product[];
  let bundleTitle = `Paket Hemat Budget ${formatRp(budget)}`;

  if (keywordMatches.length >= 2) {
    candidates = keywordMatches.map((m) => m.product);
    if (detectedCats.length === 1) {
      bundleTitle = `Paket ${CATEGORY_LABELS[detectedCats[0]]} ≤ ${formatRp(budget)}`;
    }
  } else if (detectedCats.length > 0) {
    candidates = inStock.filter((p) => detectedCats.includes(p.categoryId));
    bundleTitle = `Paket ${CATEGORY_LABELS[detectedCats[0]]} ≤ ${formatRp(budget)}`;
  } else {
    // Paket belanja umum: utamakan produk bersubsidi & sembako/minuman/kebutuhan harian
    candidates = [...inStock].sort((a, b) => {
      const priorityA =
        (a.categoryId === 'c3' ? 20 : a.categoryId === 'c2' ? 12 : 8) +
        (getProductSavings(a) > 0 ? 15 : 0);
      const priorityB =
        (b.categoryId === 'c3' ? 20 : b.categoryId === 'c2' ? 12 : 8) +
        (getProductSavings(b) > 0 ? 15 : 0);
      if (priorityB !== priorityA) return priorityB - priorityA;
      return a.price - b.price;
    });
  }

  const affordableCandidates = candidates.filter((p) => p.price <= budget);
  const selected: Product[] = [];
  const usedCategories = new Set<string>();
  let runningTotal = 0;
  const maxItems = budget >= 100000 ? 6 : 5;

  // Pass 1: pilih variasi produk bernilai tinggi tanpa melebihi budget
  for (const item of affordableCandidates) {
    if (selected.length >= maxItems) break;
    if (runningTotal + item.price > budget) continue;
    // Bila umum (tanpa filter 1 kategori), usahakan variasi di awal
    if (
      detectedCats.length === 0 &&
      selected.length < 3 &&
      usedCategories.has(item.categoryId) &&
      affordableCandidates.length > 6
    ) {
      continue;
    }
    selected.push(item);
    usedCategories.add(item.categoryId);
    runningTotal += item.price;
  }

  // Pass 2: maksimalkan sisa budget dengan produk relevan yang masih muat
  const selectedIds = new Set(selected.map((s) => s.id));
  const fillerPool = [
    ...affordableCandidates,
    ...inStock.filter((p) => p.price <= budget - runningTotal),
  ].sort((a, b) => b.price - a.price);

  for (const item of fillerPool) {
    if (selected.length >= maxItems) break;
    if (selectedIds.has(item.id)) continue;
    if (runningTotal + item.price <= budget) {
      selected.push(item);
      selectedIds.add(item.id);
      runningTotal += item.price;
    }
  }

  const totalSavings = selected.reduce((sum, p) => sum + getProductSavings(p), 0);
  const remainingBudget = budget - runningTotal;

  const savingsNote =
    totalSavings > 0
      ? ` termasuk hemat subsidi silang **${formatRp(totalSavings)}**`
      : '';

  return {
    text: `Siap Kak! Untuk budget **${formatRp(budget)}**, Mayo racikkan **${selected.length} produk** pilihan dengan total **${formatRp(runningTotal)}**${savingsNote} (sisa ${formatRp(remainingBudget)}):`,
    recommendedProducts: selected,
    bundleSummary: {
      title: bundleTitle,
      budget,
      totalPrice: runningTotal,
      totalSavings,
      remainingBudget,
    },
    suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️', 'Paket Sembako Hemat 🌾'],
  };
}

function buildSembakoPackage(products: Product[]): MayoAssistantReply {
  const inStockSembako = products.filter((p) => p.categoryId === 'c3' && p.stock > 0);
  // Pilih kombinasi sembako harian populer & bersubsidi (Minyak/Gula/Tepung/Bawang/Mie/Kecap)
  const preferredIds = ['p43', 'p3', 'p9', 'p10', 'p13', 'p1'];
  const picked: Product[] = [];

  for (const id of preferredIds) {
    const found = inStockSembako.find((p) => p.id === id);
    if (found && picked.length < 4) {
      picked.push(found);
    }
  }

  for (const fallback of inStockSembako) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => p.id === fallback.id)) {
      picked.push(fallback);
    }
  }

  const totalPrice = picked.reduce((s, p) => s + p.price, 0);
  const totalSavings = picked.reduce((s, p) => s + getProductSavings(p), 0);

  return {
    text: `Ini rekomendasi **Paket Sembako Hemat** favorit keluarga di MayoMart Kak! Semua mendapat subsidi silang AI sehingga totalnya hanya **${formatRp(
      totalPrice
    )}**${totalSavings > 0 ? ` (hemat **${formatRp(totalSavings)}**)` : ''}:`,
    recommendedProducts: picked,
    bundleSummary: {
      title: 'Paket Sembako Hemat Keluarga',
      totalPrice,
      totalSavings,
    },
    suggestedPrompts: ['Belanja 50 Ribu 💰', 'Promo Hari Ini 🏷️', 'Cek Keranjang Saya 🛒'],
  };
}

function buildCartSummaryReply(ctx: MayoAssistantContext): MayoAssistantReply {
  if (ctx.cartItems.length === 0) {
    const topPromos = ctx.products
      .filter((p) => p.stock > 0 && getProductSavings(p) > 0)
      .sort((a, b) => getProductSavings(b) - getProductSavings(a))
      .slice(0, 3);

    return {
      text: 'Keranjang belanja Kakak saat ini masih kosong 🛒. Yuk mulai tambahkan produk Harga Spesial di bawah ini langsung dari chat!',
      recommendedProducts: topPromos,
      suggestedPrompts: ['Promo Hari Ini 🏷️', 'Paket Sembako Hemat 🌾', 'Belanja 50 Ribu 💰'],
    };
  }

  const previewLines = ctx.cartItems
    .slice(0, 5)
    .map((item) => `• ${item.quantity}x ${item.name} (${formatRp(item.price * item.quantity)})`)
    .join('\n');
  const extraCount = ctx.cartItems.length > 5 ? `\n• ...dan ${ctx.cartItems.length - 5} produk lainnya` : '';

  const freeShippingThreshold = 100000;
  const remainingFreeShip = Math.max(0, freeShippingThreshold - ctx.cartTotal);
  const shippingInfo =
    remainingFreeShip === 0
      ? '🎉 Belanjaan Kakak sudah dapat **Gratis Ongkir**!'
      : `🚚 Tambah **${formatRp(remainingFreeShip)}** lagi untuk dapat **Gratis Ongkir**.`;

  const savingsInfo =
    ctx.cartSavings > 0
      ? `\n✨ Total Hemat Subsidi Silang: **${formatRp(ctx.cartSavings)}**`
      : '';

  const checkoutNote = ctx.isAuthenticated
    ? `Kakak sudah login sebagai **${ctx.userName ?? 'Member'}**, jadi bisa langsung lanjut **Checkout** kapan saja!`
    : 'Saat klik **Checkout**, Kakak akan diminta **Masuk / Daftar Akun** terlebih dahulu (tenang, isi keranjang tetap tersimpan otomatis!).';

  return {
    text: `Saat ini ada **${ctx.cartCount} barang** di keranjang Kakak:\n${previewLines}${extraCount}\n\n💰 Subtotal: **${formatRp(
      ctx.cartTotal
    )}**${savingsInfo}\n${shippingInfo}\n\n${checkoutNote}`,
    actionType: 'open-cart',
    suggestedPrompts:
      remainingFreeShip > 0 && remainingFreeShip <= 50000
        ? [`Belanja ${Math.ceil(remainingFreeShip / 1000)} Ribu 💰`, 'Promo Hari Ini 🏷️']
        : ['Promo Hari Ini 🏷️', 'Cara Pembayaran 💳'],
  };
}

export function generateMayoResponse(
  rawQuery: string,
  ctx: MayoAssistantContext
): MayoAssistantReply {
  const trimmed = rawQuery.trim();
  const norm = normalizeText(trimmed);

  // 1. Cek Keranjang & Total Hemat
  if (
    /\b(keranjang|belanjaan saya|total belanja|isi keranjang|berapa hemat|total hemat)\b/.test(norm)
  ) {
    return buildCartSummaryReply(ctx);
  }

  // 2. Paket Sembako Hemat eksplisit (tanpa angka budget khusus)
  const detectedBudget = parseIndonesianBudget(trimmed);
  if (norm.includes('paket sembako') && detectedBudget === null) {
    return buildSembakoPackage(ctx.products);
  }

  // 3. Rekomendasi Paket Berdasarkan Budget (cth: "belanja 50 ribu", "di bawah 30rb", "paket hemat 100.000")
  if (detectedBudget !== null) {
    return buildBudgetBundle(detectedBudget, trimmed, ctx.products);
  }

  // 4. Bantuan Riwayat Pesanan, Akun/Login, Pengiriman, Pembayaran & Subsidi Silang
  if (/\b(riwayat|histori|pesanan saya|status pesanan|lacak pesanan|orderan)\b/.test(norm)) {
    if (ctx.isAuthenticated) {
      return {
        text: `Kak **${
          ctx.userName ?? ''
        }** bisa melihat seluruh transaksi sebelumnya melalui menu **Riwayat Pesanan** di bagian atas halaman 📋. Di sana tersedia kode pesanan, status pengiriman, rincian subsidi silang, serta tombol **Pesan Lagi**!`,
        actionType: 'open-history',
        suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️'],
      };
    }
    return {
      text: ' Untuk melihat **Riwayat Pesanan**, Kakak perlu **Masuk (Login)** terlebih dahulu melalui tombol **Masuk** di pojok kanan atas. Setiap pesanan yang Kakak checkout akan otomatis tersimpan di akun Kakak!',
      actionType: 'open-auth',
      suggestedPrompts: ['Promo Hari Ini 🏷️', 'Cara Belanja 🛍️'],
    };
  }

  if (/\b(login|masuk akun|daftar akun|registrasi|buat akun|sign in|sign up)\b/.test(norm)) {
    return {
      text: ctx.isAuthenticated
        ? `Kakak saat ini sudah masuk sebagai **${ctx.userName ?? 'Pelanggan'}** ✅. Kakak bisa langsung checkout atau membuka **Riwayat Pesanan** kapan saja.`
        : 'Kakak bebas memilih produk dan mengisi keranjang tanpa harus login dulu 😊. Saat ingin **Checkout** atau membuka **Riwayat Pesanan**, klik tombol **Masuk** — seluruh isi keranjang Kakak dijamin tetap tersimpan!',
      actionType: ctx.isAuthenticated ? 'open-cart' : 'open-auth',
      suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️'],
    };
  }

  if (/\b(cara belanja|cara pesan|gimana cara beli|panduan)\b/.test(norm)) {
    return {
      text: 'Cara belanja di **MayoMart** mudah banget Kak:\n1️⃣ Pilih produk dari katalog atau klik **+ Keranjang** langsung dari chat ini.\n2️⃣ Buka ikon **Keranjang** di kanan atas untuk cek subtotal & gratis ongkir.\n3️⃣ Klik **Checkout** (masuk/daftar akun singkat jika belum login).\n4️⃣ Isi alamat, pilih pengiriman (Instant / Same Day) & pembayaran (QRIS, Transfer, atau COD). Selesai! 🎉',
      suggestedPrompts: ['Promo Hari Ini 🏷️', 'Paket Sembako Hemat 🌾', 'Belanja 50 Ribu 💰'],
    };
  }

  if (/\b(ongkir|ongkos kirim|pengiriman|kurir|antar|kirim)\b/.test(norm)) {
    return {
      text: 'MayoMart menyediakan 2 pilihan pengiriman cepat:\n• **Instant Courier** (1–2 jam sampai) — Rp 25.000\n• **Same Day** (6–8 jam sampai) — Rp 15.000\n\n🎉 **GRATIS ONGKIR** otomatis untuk total belanja minimal **Rp 100.000**!',
      suggestedPrompts: ['Belanja 100 Ribu 💰', 'Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️'],
    };
  }

  if (/\b(cara pembayaran|metode pembayaran|cara bayar|pembayaran|qris|transfer|cod)\b/.test(norm)) {
    return {
      text: 'MayoMart menerima pembayaran lengkap & praktis:\n• **QRIS** (GoPay, OVO, DANA, ShopeePay, m-Banking)\n• **Transfer Bank** (BCA, Mandiri, BNI)\n• **COD** (Bayar di Tempat saat kurir tiba) 💳',
      suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️'],
    };
  }

  if (/\b(retur|rusak|komplain|garansi)\b/.test(norm)) {
    return {
      text: 'Jangan khawatir Kak 🙏 Jika ada produk yang kurang segar atau rusak saat diterima, Kakak dapat mengajukan retur/penggantian dalam **1x24 jam** dengan melampirkan foto produk dan kode dari **Riwayat Pesanan**.',
      suggestedPrompts: ['Promo Hari Ini 🏷️', 'Rekomendasi Minuman 🥤'],
    };
  }

  // 5. Penemuan Promo / Diskon / Subsidi Silang ("Harga Spesial")
  if (/\b(promo|diskon|harga spesial|subsidi|potongan|murah|lagi turun)\b/.test(norm)) {
    const detectedCats = detectCategories(norm);
    const discounted = ctx.products
      .filter(
        (p) =>
          p.stock > 0 &&
          (p.isSubsidized || getProductSavings(p) > 0) &&
          (detectedCats.length === 0 || detectedCats.includes(p.categoryId))
      )
      .sort((a, b) => {
        // Prioritaskan persentase & nominal penghematan terbesar
        const pctA = a.originalPrice ? (a.originalPrice - a.price) / a.originalPrice : 0;
        const pctB = b.originalPrice ? (b.originalPrice - b.price) / b.originalPrice : 0;
        if (Math.abs(pctB - pctA) > 0.03) return pctB - pctA;
        return getProductSavings(b) - getProductSavings(a);
      })
      .slice(0, 4);

    if (discounted.length > 0) {
      const totalPromoSavings = discounted.reduce((s, p) => s + getProductSavings(p), 0);
      const catLabel =
        detectedCats.length === 1 ? ` kategori **${CATEGORY_LABELS[detectedCats[0]]}**` : '';

      return {
        text: `Ini daftar produk **Harga Spesial**${catLabel} yang sedang disubsidi AI hari ini Kak ✨! Kalau ambil keempatnya, Kakak hemat **${formatRp(
          totalPromoSavings
        )}**:`,
        recommendedProducts: discounted,
        suggestedPrompts: ['Paket Sembako Hemat 🌾', 'Belanja 50 Ribu 💰', 'Cek Keranjang Saya 🛒'],
      };
    }
  }

  // 6. Sapaan singkat
  const isPureGreeting =
    /^(halo|hai|hi|hei|pagi|selamat pagi|siang|selamat siang|sore|selamat sore|malam|selamat malam|assalamualaikum|permisi|tes|test|menu|bantu)(\s+(kak|min|mayo|mayobot))*[!?.]*$/.test(
      norm
    );
  if (isPureGreeting) {
    const greetingName = ctx.userName ? ` Kak **${ctx.userName}**` : ' Kak';
    return {
      text: `Halo${greetingName}! 👋 Saya **Mayo**, asisten belanja pintar MayoMart. Kakak bisa tanya saya untuk:\n• Cari produk (misal: *"ada kopi atau susu?"*, *"mie instan"*)\n• Cek **Promo Hari Ini 🏷️** (Harga Spesial subsidi silang)\n• Racik paket sesuai budget (misal: *"belanja 50 ribu"*)\n• Cek isi keranjang & total penghematan Kakak!`,
      suggestedPrompts: DEFAULT_QUICK_PROMPTS,
    };
  }

  // 7. Pencarian Produk, Sinonim Kebutuhan Harian & Rekomendasi Kategori
  const scoredMatches = scoreProductsForQuery(trimmed, ctx.products);
  if (scoredMatches.length > 0) {
    const isAskingStock = /\b(stok|tersedia|habis|sisa)\b/.test(norm);
    const isAskingPrice = /\b(harga|berapa)\b/.test(norm);

    // Bila mencari 1 produk spesifik dengan skor sangat tinggi
    const top = scoredMatches[0];
    const topRecommendations = scoredMatches
      .filter((m) => m.score >= Math.max(14, top.score * 0.35))
      .slice(0, 4)
      .map((m) => m.product);

    if (isAskingStock && top.score >= 28) {
      const p = top.product;
      const stockMsg =
        p.stock > 0
          ? `Stok **${p.name}** (${p.weightOrSize}) saat ini **tersedia (${p.stock} pcs)** dengan harga **${formatRp(
              p.price
            )}** Kak! Bisa langsung klik **+ Keranjang** di bawah ya:`
          : `Mohon maaf Kak, stok **${p.name}** saat ini sedang **habis** 😢. Sebagai gantinya, berikut pilihan produk serupa yang ready stok:`;

      const displayList =
        p.stock > 0
          ? topRecommendations
          : [
              p,
              ...ctx.products
                .filter((alt) => alt.categoryId === p.categoryId && alt.id !== p.id && alt.stock > 0)
                .slice(0, 3),
            ];

      return {
        text: stockMsg,
        recommendedProducts: displayList,
        suggestedPrompts: ['Promo Hari Ini 🏷️', 'Cek Keranjang Saya 🛒'],
      };
    }

    if (isAskingPrice && top.score >= 28) {
      const p = top.product;
      const saving = getProductSavings(p);
      const priceExplain =
        saving > 0 && p.originalPrice
          ? `Harga **${p.name}** (${p.weightOrSize}) sedang dapat **Harga Spesial** menjadi **${formatRp(
              p.price
            )}** dari harga normal ${formatRp(p.originalPrice)} (hemat **${formatRp(saving)}**)! 🎉`
          : `Harga **${p.name}** (${p.weightOrSize}) saat ini **${formatRp(p.price)}** Kak.`;

      return {
        text: priceExplain,
        recommendedProducts: topRecommendations,
        suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️'],
      };
    }

    // Rekomendasi kategori atau hasil pencarian umum
    const detectedCats = detectCategories(norm);
    const inStockRecs = topRecommendations.filter((p) => p.stock > 0);
    const finalRecs = inStockRecs.length > 0 ? inStockRecs : topRecommendations;

    if (detectedCats.length === 1 && top.score <= 25) {
      const catName = CATEGORY_LABELS[detectedCats[0]];
      return {
        text: `Berikut rekomendasi produk **${catName}** pilihan terbaik di MayoMart untuk Kakak:`,
        recommendedProducts: finalRecs,
        suggestedPrompts: ['Belanja 50 Ribu 💰', 'Promo Hari Ini 🏷️', 'Cek Keranjang Saya 🛒'],
      };
    }

    return {
      text: `Mayo temukan **${finalRecs.length} produk** yang cocok dengan pencarian Kakak. Klik **+ Keranjang** untuk langsung menambahkannya ya:`,
      recommendedProducts: finalRecs,
      suggestedPrompts: ['Cek Keranjang Saya 🛒', 'Promo Hari Ini 🏷️', 'Belanja 50 Ribu 💰'],
    };
  }

  // 8. Graceful Fallback: Tidak ada produk persis cocok -> tawarkan alternatif populer & bersubsidi
  const popularAlternatives = ctx.products
    .filter((p) => p.stock > 0)
    .sort((a, b) => getProductSavings(b) - getProductSavings(a))
    .slice(0, 3);

  return {
    text: `Maaf Kak, Mayo belum menemukan produk yang persis cocok dengan **"${trimmed}"** di katalog saat ini 🙏. Coba kata kunci seperti *sembako, minuman, cemilan, sabun,* atau sebutkan budget seperti *"belanja 50 ribu"*. Berikut produk **Harga Spesial** terpopuler hari ini:`,
    recommendedProducts: popularAlternatives,
    suggestedPrompts: DEFAULT_QUICK_PROMPTS,
  };
}
