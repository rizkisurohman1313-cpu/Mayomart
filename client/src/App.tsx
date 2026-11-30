import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/Categories';
import ProductGrid from './components/ProductGrid';
import CartSidebar from './components/CartSidebar';
import MayoBot from './components/MayoBot';
import { CartProvider, useCart } from './context/CartContext';
import { api } from './services/api';
import type { Category, Product } from './types';
import { useAIPricing } from './services/aiPricingEngine';
import { categoriesData, productsData } from './data/mockData';
import CheckoutModal from './components/CheckoutModal';
import ProductDetailView from './components/ProductDetailView';

// Inner component that has access to CartContext (for searchQuery)
const AppInner: React.FC<{ categories: Category[]; initialProducts: Product[]; loading: boolean }> = ({
  categories,
  initialProducts,
  loading,
}) => {
  const { searchQuery, setSearchQuery, selectedCategoryId, setSelectedCategoryId, selectedProduct } = useCart();
  const { products } = useAIPricing(initialProducts);

  const currentProducts = products || initialProducts || [];

  // Filter by text search (name or description)
  const textFiltered = searchQuery.trim()
    ? currentProducts.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : currentProducts;

  // Filter by selected category
  const filteredProducts = selectedCategoryId
    ? textFiltered.filter(p => p.categoryId === selectedCategoryId)
    : textFiltered;

  const isFiltering = searchQuery.trim() !== '' || selectedCategoryId !== '';
  const filterLabel = selectedCategoryId
    ? categories.find(c => c.id === selectedCategoryId)?.name || selectedCategoryId
    : `"${searchQuery}"`;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 selection:bg-primary/20 selection:text-primary">
      <Navbar />

      {loading ? (
        <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          <p className="text-slate-500 text-sm font-medium animate-pulse">Memuat produk...</p>
        </div>
      ) : selectedProduct ? (
        <ProductDetailView />
      ) : (
        <main>
          {/* Hide hero & categories when filtering */}
          {!isFiltering && (
            <div className="animate-fade-in">
              <Hero />
              <Categories categories={categories} />
            </div>
          )}

          {/* Active Filter Banner */}
          {isFiltering && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 animate-fade-in">
              <div className="glass-panel border-primary/20 rounded-2xl p-5 flex items-center justify-between shadow-sm">
                <p className="text-sm text-slate-700">
                  Menampilkan <strong className="text-slate-900">{filteredProducts.length}</strong> hasil untuk{' '}
                  <strong className="text-primary bg-primary/5 px-2 py-1 rounded-md">{filterLabel}</strong>
                </p>
                <button
                  onClick={clearFilters}
                  className="text-xs text-slate-500 font-semibold hover:text-primary hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-colors ml-4 flex-shrink-0"
                >
                  ✕ Hapus Filter
                </button>
              </div>
            </div>
          )}

          {/* Product Grids */}
          {isFiltering ? (
            filteredProducts.length > 0 ? (
              <ProductGrid
                title={`🔍 Hasil Pencarian (${filteredProducts.length} produk)`}
                products={filteredProducts}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <span className="text-5xl mb-4">🔍</span>
                <p className="text-lg font-semibold text-gray-500 mb-1">Produk tidak ditemukan</p>
                <p className="text-sm">Coba cari dengan kata kunci yang berbeda ya Kak!</p>
                <button onClick={clearFilters} className="mt-4 text-sm text-primary font-semibold hover:underline">
                  Kembali ke Beranda
                </button>
              </div>
            )
          ) : (
            <>
              <ProductGrid
                title="🔥 Terlaris Minggu Ini"
                products={currentProducts.slice(0, 5)}
              />
              <ProductGrid
                title="🌾 Sembako & Kebutuhan Dapur"
                products={currentProducts.filter(p => p.categoryId === 'c3')}
              />
              <ProductGrid
                title="🍟 Makanan Ringan & Camilan"
                products={currentProducts.filter(p => p.categoryId === 'c1')}
              />
              <ProductGrid
                title="🥤 Minuman Segar"
                products={currentProducts.filter(p => p.categoryId === 'c2')}
              />
              <ProductGrid
                title="🏠 Kebutuhan Rumah Tangga"
                products={currentProducts.filter(p => p.categoryId === 'c4')}
              />
              <ProductGrid
                title="💆 Perawatan Diri"
                products={currentProducts.filter(p => p.categoryId === 'c5')}
              />
            </>
          )}
        </main>
      )}

      <CartSidebar />
      <CheckoutModal />
      <MayoBot products={currentProducts} />

      <footer className="bg-white border-t border-gray-200 mt-12 py-8 text-center text-sm text-gray-500">
        <p>© 2026 Mayo Mart · Belanja Nyaman, Harga Hemat 🛒</p>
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
    fetchData();
  }, []);

  return (
    <CartProvider>
      <AppInner categories={categories} initialProducts={products} loading={loading} />
    </CartProvider>
  );
}

export default App;
