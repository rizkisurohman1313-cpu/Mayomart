import React, { useState } from 'react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Plus, Check, ShoppingCart } from 'lucide-react';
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
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-200/50 overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full group relative">
      {/* Image */}
      <div 
        className="relative aspect-square bg-white border-b border-slate-100 overflow-hidden cursor-pointer flex items-center justify-center"
        onClick={() => setSelectedProduct(product)}
      >
        <ProductImage
          product={product}
          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
        />
        
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 items-start">
          {isLowStock && !isOutOfStock && (
            <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              Sisa {product.stock}
            </span>
          )}
          {product.isSubsidized && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
              <span>🔥</span> Harga Spesial
            </span>
          )}
        </div>

        {/* Premium Tooltip */}
        {product.tier === 'premium' && (
          <div className="absolute top-2 right-2 group/tooltip">
            <div className="bg-gradient-to-r from-amber-200 to-amber-400 text-amber-900 w-6 h-6 rounded-full flex items-center justify-center shadow-sm cursor-help">
              <span className="text-xs">✨</span>
            </div>
            <div className="absolute top-full right-0 mt-1 w-32 bg-gray-900 text-white text-[10px] p-2 rounded-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-10 text-right shadow-xl">
              Produk Premium Pilihan
            </div>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="bg-gray-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
              Habis
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-grow">
        <span className="text-[11px] text-slate-500 font-medium tracking-wide uppercase">{product.weightOrSize}</span>
        <h3 className="text-sm font-semibold text-slate-800 leading-snug mt-1 mb-3 line-clamp-2 flex-grow group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        
        <div className="mt-auto">
          {/* Price Container */}
          <div className="mb-2">
            {product.isSubsidized && product.originalPrice ? (
              <div className="flex flex-col">
                <span className="text-[11px] text-gray-400 line-through decoration-red-400">
                  Rp {product.originalPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-green-600 font-bold text-base flex items-center gap-1">
                  Rp {product.price.toLocaleString('id-ID')}
                </span>
              </div>
            ) : (
              <p className="text-primary font-bold text-base">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-95'
                : 'bg-primary/10 text-primary hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/30 active:scale-95'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={14} />
                Ditambahkan!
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
