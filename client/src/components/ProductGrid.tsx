import React, { useEffect, useState } from 'react';
import type { Product } from '../types';
import ProductCard from './ProductCard';
import { api } from '../services/api';

interface ProductGridProps {
  title: string;
  products?: Product[];
}

const ProductGrid: React.FC<ProductGridProps> = ({ title, products: propProducts }) => {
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

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [propProducts]);

  const products = propProducts ?? fetchedProducts;
  const isLoading = propProducts === undefined ? loading : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-16">
      <div className="flex justify-between items-end mb-8">
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">{title}</h2>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <p className="text-slate-500 font-medium animate-pulse">Memuat katalog Mayomart...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-500 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
