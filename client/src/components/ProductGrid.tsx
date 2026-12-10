import React, { useEffect, useState } from 'react';
import type { Product } from '../types';
import ProductCard from './ProductCard';
import { api } from '../services/api';

interface ProductGridProps {
  title: string;
  subtitle?: string;
  products?: Product[];
}

const ProductGrid: React.FC<ProductGridProps> = ({
  title,
  subtitle,
  products: propProducts,
}) => {
  const [fetchedProducts, setFetchedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(propProducts === undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (propProducts !== undefined) {
      return;
    }

    let cancelled = false;
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.products.getAll();
        if (!cancelled) {
          setFetchedProducts(data);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        if (!cancelled) {
          setError('Mohon maaf, terjadi kesalahan saat memuat data produk.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [propProducts]);

  const products = propProducts ?? fetchedProducts;
  const isLoading = propProducts === undefined ? loading : false;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-12">
      <div className="flex flex-wrap justify-between items-end gap-2 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-emerald-600" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1 ml-4">{subtitle}</p>
          )}
        </div>

        {!isLoading && products.length > 0 && (
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full">
            {products.length} Produk
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <p className="text-slate-500 font-medium animate-pulse">Memuat katalog MayoMart...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-center font-medium text-sm">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductGrid;
