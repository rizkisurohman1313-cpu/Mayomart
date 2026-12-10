import React, { useState } from 'react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Plus, Check, ShoppingCart, Tag, Sparkles } from 'lucide-react';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setSelectedProduct } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 15;

  const handleAddToCart = () => {
    if (isOutOfStock || justAdded) return;
    addToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col h-full group relative p-2.5 sm:p-3">
      {/* Image Framing */}
      <div
        className="relative aspect-square bg-slate-50/70 rounded-xl p-3 overflow-hidden cursor-pointer flex items-center justify-center"
        onClick={() => setSelectedProduct(product)}
      >
        <ProductImage
          product={product}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top-Left Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 items-start">
          {product.isSubsidized && (
            <span className="bg-rose-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm inline-flex items-center gap-1">
              <Tag size={10} />
              Harga Spesial
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="bg-slate-800/85 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
              Sisa {product.stock}
            </span>
          )}
        </div>

        {/* Top-Right Premium Indicator */}
        {product.tier === 'premium' && (
          <div className="absolute top-2 right-2 group/tooltip">
            <div className="bg-teal-50 border border-teal-200/80 text-teal-700 w-6 h-6 rounded-full flex items-center justify-center shadow-sm cursor-help">
              <Sparkles size={12} />
            </div>
            <div className="absolute top-full right-0 mt-1 w-32 bg-slate-900 text-white text-[10px] p-2 rounded-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-10 text-right shadow-xl">
              Produk Premium Pilihan
            </div>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
            <span className="bg-slate-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3 px-1 pb-0.5 flex flex-col flex-grow">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {product.weightOrSize}
        </span>

        <h3
          onClick={() => setSelectedProduct(product)}
          className="text-sm font-bold text-slate-800 leading-snug mt-1 mb-3 line-clamp-2 flex-grow cursor-pointer group-hover:text-emerald-700 transition-colors"
        >
          {product.name}
        </h3>

        <div className="mt-auto">
          {/* Price Block */}
          <div className="mb-2.5 min-h-[40px] flex flex-col justify-end">
            {product.isSubsidized && product.originalPrice && product.originalPrice > product.price ? (
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 line-through decoration-rose-400">
                  Rp {product.originalPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-emerald-600 font-extrabold text-base leading-tight">
                  Rp {product.price.toLocaleString('id-ID')}
                </span>
              </div>
            ) : (
              <p className="text-emerald-700 font-extrabold text-base leading-tight">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            )}
          </div>

          {/* Full-Width Add to Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all duration-200 ${
              isOutOfStock
                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                : justAdded
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm scale-[0.98]'
                  : 'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-600 hover:border-emerald-600 hover:text-white active:scale-[0.98]'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={14} />
                Ditambahkan
              </>
            ) : isOutOfStock ? (
              <>
                <ShoppingCart size={14} />
                Stok Habis
              </>
            ) : (
              <>
                <Plus size={14} />
                Keranjang
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
