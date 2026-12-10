import { useState, useEffect, useCallback } from 'react';
import { Package, Loader2, ChevronDown, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { Product } from '../types';

interface CatalogSectionProps {
  searchQuery: string;
  categoryId: string;
  categoryName: string;
  onClearFilters: () => void;
}

const PAGE_SIZE = 24;

function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white/60 backdrop-blur-sm border border-white/30 p-3 animate-pulse">
      <div className="w-full aspect-square rounded-xl bg-gray-200" />
      <div className="mt-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded-full w-3/4" />
        <div className="h-3 bg-gray-200 rounded-full w-1/2" />
        <div className="h-4 bg-gray-200 rounded-full w-2/3 mt-2" />
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const displayPrice = product.discountPrice ?? product.aiAdjustedPrice ?? product.price;
  const hasDiscount =
    (product.discountPrice !== undefined && product.discountPrice < product.price) ||
    (product.aiAdjustedPrice !== undefined && product.aiAdjustedPrice < product.price);

  return (
    <div className="rounded-2xl bg-white/70 backdrop-blur-sm border border-white/30 shadow-sm hover:shadow-md transition-all p-3 group">
      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {product.isPromo && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-red-500 text-white text-[10px] font-bold">
            PROMO
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-slate-800/85 text-white text-[10px] font-bold">
            Sisa {product.stock}
          </span>
        )}
      </div>
      <div className="mt-2.5">
        {product.brand && (
          <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">
            {product.brand}
          </p>
        )}
        <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mt-0.5">
          {product.name}
        </h3>
        <p className="text-[11px] text-gray-400 mt-0.5">{product.weightOrSize}</p>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-emerald-600">
            Rp{displayPrice.toLocaleString('id-ID')}
          </span>
          {hasDiscount && (
            <span className="text-[11px] text-gray-400 line-through">
              Rp{product.price.toLocaleString('id-ID')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CatalogSection({
  searchQuery,
  categoryId,
  categoryName,
  onClearFilters,
}: CatalogSectionProps) {
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset when filters change
  useEffect(() => {
    setProducts([]);
    setTotalCount(0);
    setPage(1);
    setError(null);
  }, [debouncedSearch, categoryId]);

  // Fetch products
  useEffect(() => {
    // Don't fetch if neither category nor search is active
    if (!categoryId && !debouncedSearch) return;

    let cancelled = false;
    const isFirstPage = page === 1;

    const fetchData = async () => {
      if (isFirstPage) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const result = await api.products.getPaginated({
          page,
          pageSize: PAGE_SIZE,
          categoryId: categoryId || undefined,
          search: debouncedSearch || undefined,
        });

        if (cancelled) return;

        if (isFirstPage) {
          setProducts(result.products);
        } else {
          setProducts(prev => [...prev, ...result.products]);
        }
        setTotalCount(result.totalCount);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat produk');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, categoryId]);

  const handleLoadMore = useCallback(() => {
    setPage(prev => prev + 1);
  }, []);

  const hasMore = products.length < totalCount;

  // Don't render if no filters are active
  if (!categoryId && !searchQuery) return null;

  const filterLabel = categoryName || (debouncedSearch ? `Pencarian: "${debouncedSearch}"` : '');

  return (
    <section className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Package className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">{filterLabel}</h2>
            {!loading && (
              <p className="text-xs text-gray-500">
                Menampilkan {products.length} dari {totalCount} produk
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <XCircle className="w-4 h-4" />
          Hapus Filter
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Products Grid */}
      {!loading && products.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white/70 backdrop-blur-sm border border-white/30 shadow-sm text-sm font-medium text-gray-700 hover:bg-white/90 transition-all disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memuat...
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Muat Lebih Banyak
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
            <Package className="w-7 h-7 text-gray-300" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Produk tidak ditemukan</p>
            <p className="text-xs text-gray-400 mt-1">
              Coba ubah kata kunci atau pilih kategori lain
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
