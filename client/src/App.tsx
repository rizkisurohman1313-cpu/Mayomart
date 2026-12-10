import React, { useEffect, useState } from 'react';
import { ShoppingBag, SearchX } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/Categories';
import ProductGrid from './components/ProductGrid';
import CartSidebar from './components/CartSidebar';
import MayoBot from './components/MayoBot';
import AuthModal from './components/AuthModal';
import OrderHistoryModal from './components/OrderHistoryModal';
import CheckoutModal from './components/CheckoutModal';
import ProductDetailView from './components/ProductDetailView';
import { CartProvider, useCart } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { api } from './services/api';
import type { Category, Product } from './types';
import { useAIPricing } from './services/aiPricingEngine';
import { categoriesData, productsData } from './data/mockData';

// Inner component that has access to AuthContext and CartContext
const AppInner: React.FC<{
  categories: Category[];
  initialProducts: Product[];
  loading: boolean;
}> = ({ categories, initialProducts, loading }) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategoryId,
    setSelectedCategoryId,
    selectedProduct,
    isCheckoutOpen,
    setIsCheckoutOpen,
  } = useCart();
  const {
    user,
    isAuthModalOpen,
    authModalTab,
    isOrderHistoryOpen,
    setIsOrderHistoryOpen,
  } = useAuth();
  const { products } = useAIPricing(initialProducts);

  const currentProducts = products || initialProducts || [];

  // Filter by text search (name or description)
  const textFiltered = searchQuery.trim()
    ? currentProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : currentProducts;

  // Filter by selected category
  const filteredProducts = selectedCategoryId
    ? textFiltered.filter((p) => p.categoryId === selectedCategoryId)
    : textFiltered;

  const isFiltering = searchQuery.trim() !== '' || selectedCategoryId !== '';
  const filterLabel = selectedCategoryId
    ? categories.find((c) => c.id === selectedCategoryId)?.name || selectedCategoryId
    : `"${searchQuery}"`;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 selection:bg-emerald-500/20 selection:text-emerald-800">
      <Navbar />

      {loading ? (
        <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
          <div className="animate-spin rounded-full h-11 w-11 border-2 border-slate-200 border-t-emerald-600" />
          <p className="text-slate-500 text-sm font-medium animate-pulse">Memuat katalog segar...</p>
        </div>
      ) : selectedProduct ? (
        <ProductDetailView />
      ) : (
        <main>
          {/* Hide hero & categories when searching by text; keep categories visible when filtering by category */}
          {!isFiltering && (
            <div className="animate-fade-in">
              <Hero />
              <Categories categories={categories} />
            </div>
          )}

          {selectedCategoryId !== '' && searchQuery.trim() === '' && (
            <Categories categories={categories} />
          )}

          {/* Active Filter Banner */}
          {isFiltering && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 animate-fade-in">
              <div className="bg-white border border-emerald-200/80 rounded-2xl px-5 py-4 flex items-center justify-between shadow-sm">
                <p className="text-sm text-slate-700">
                  Menampilkan <strong className="text-slate-900">{filteredProducts.length}</strong>{' '}
                  produk untuk{' '}
                  <strong className="text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full">
                    {filterLabel}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-slate-600 font-semibold hover:text-emerald-700 hover:bg-emerald-50 px-3 py-1.5 rounded-full transition-colors ml-4 flex-shrink-0"
                >
                  ✕ Reset Filter
                </button>
              </div>
            </div>
          )}

          {/* Product Grids */}
          {isFiltering ? (
            filteredProducts.length > 0 ? (
              <ProductGrid
                title={`Hasil Pencarian (${filteredProducts.length} produk)`}
                products={filteredProducts}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 px-4 text-center text-slate-400">
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center mb-4 text-slate-400 shadow-sm">
                  <SearchX size={30} />
                </div>
                <p className="text-lg font-bold text-slate-700 mb-1">Produk tidak ditemukan</p>
                <p className="text-sm text-slate-500">
                  Coba cari dengan kata kunci yang berbeda atau pilih kategori lain ya Kak!
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-full transition-colors shadow-sm"
                >
                  Kembali ke Beranda
                </button>
              </div>
            )
          ) : (
            <>
              <ProductGrid
                title="Terlaris Minggu Ini"
                subtitle="Pilihan favorit pelanggan dengan subsidi harga terbaik hari ini"
                products={currentProducts.slice(0, 5)}
              />
              <ProductGrid
                title="Sembako & Kebutuhan Dapur"
                subtitle="Bahan pokok berkualitas dengan skema Harga Spesial subsidi silang"
                products={currentProducts.filter((p) => p.categoryId === 'c3')}
              />
              <ProductGrid
                title="Makanan Ringan & Camilan"
                subtitle="Teman santai keluarga dengan stok selalu baru"
                products={currentProducts.filter((p) => p.categoryId === 'c1')}
              />
              <ProductGrid
                title="Minuman Segar"
                subtitle="Air mineral, teh, kopi, susu, dan minuman isotonik"
                products={currentProducts.filter((p) => p.categoryId === 'c2')}
              />
              <ProductGrid
                title="Kebutuhan Rumah Tangga"
                subtitle="Perlengkapan kebersihan dan perawatan rumah sehari-hari"
                products={currentProducts.filter((p) => p.categoryId === 'c4')}
              />
              <ProductGrid
                title="Perawatan Diri"
                subtitle="Produk kebersihan tubuh, perawatan kulit, dan kesehatan keluarga"
                products={currentProducts.filter((p) => p.categoryId === 'c5')}
              />
            </>
          )}
        </main>
      )}

      <CartSidebar />

      {isAuthModalOpen && (
        <AuthModal
          initialTab={authModalTab}
          onCheckoutContinue={() => setIsCheckoutOpen(true)}
        />
      )}

      {isCheckoutOpen && user && <CheckoutModal user={user} />}

      {isOrderHistoryOpen && user && (
        <OrderHistoryModal
          user={user}
          catalogProducts={currentProducts}
          onClose={() => setIsOrderHistoryOpen(false)}
        />
      )}

      <MayoBot products={currentProducts} />

      <footer className="bg-white border-t border-slate-200/80 mt-14 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center">
              <ShoppingBag size={15} />
            </div>
            <span className="font-extrabold text-slate-900">
              <span className="text-emerald-600">Mayo</span>Mart
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs sm:text-sm">Belanja Segar, Harga Hemat Bersubsidi</span>
          </div>
          <p className="text-xs text-slate-400">© 2026 MayoMart Indonesia. Hak cipta dilindungi.</p>
        </div>
      </footer>
    </div>
  );
};

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, prods] = await Promise.all([
          api.categories.getAll(),
          api.products.getAll(),
        ]);
        setCategories(cats && cats.length > 0 ? cats : categoriesData);
        setProducts(prods && prods.length > 0 ? prods : productsData);
      } catch (error) {
        console.error('Error fetching data, fallback ke data lokal:', error);
        setCategories(categoriesData);
        setProducts(productsData);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <AppInner categories={categories} initialProducts={products} loading={loading} />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
