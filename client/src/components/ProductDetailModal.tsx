import React, { useEffect } from 'react';
import { X, ShoppingCart, Info, Package } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock === 0;

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent scrolling when modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      addToCart(product);
      onClose(); // Close modal after adding
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 z-[9999]">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row transition-all duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 bg-white/50 backdrop-blur-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 p-2 rounded-full transition-all z-10"
        >
          <X size={20} />
        </button>

        {/* Product Image Section */}
        <div className="w-full md:w-1/2 bg-white border-b md:border-b-0 md:border-r border-gray-100 relative min-h-[250px] md:min-h-full flex items-center justify-center p-6">
          <ProductImage
            product={product}
            className="w-full aspect-square max-h-[300px] md:max-h-[400px] object-contain"
          />
          {product.isSubsidized && (
            <div className="absolute top-4 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
              <span>⚖️</span> Disubsidi AI
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div className="w-full md:w-1/2 p-6 flex flex-col overflow-y-auto">
          <div className="mb-2">
            <span className="text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">
              {product.weightOrSize}
            </span>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
            {product.name}
          </h2>

          <div className="mb-6">
            {product.isSubsidized && product.originalPrice ? (
              <div className="flex flex-col">
                <span className="text-sm text-gray-400 line-through decoration-red-400">
                  Rp {product.originalPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-green-600 font-bold text-3xl flex items-center gap-2">
                  Rp {product.price.toLocaleString('id-ID')}
                </span>
              </div>
            ) : (
              <p className="text-primary font-bold text-3xl">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            )}
          </div>

          <div className="space-y-4 mb-8">
            <div>
              <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5 mb-1">
                <Info size={16} className="text-gray-400" />
                Deskripsi Produk
              </h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                {product.description || "Belum ada deskripsi untuk produk ini."}
              </p>
            </div>
            
            <div className="flex items-center gap-4 py-3 px-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 text-sm">
                <Package size={16} className="text-gray-500" />
                <span className="text-gray-700">Stok Tersedia:</span>
                <strong className={isOutOfStock ? "text-red-500" : "text-gray-900"}>
                  {product.stock} pcs
                </strong>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-auto pt-4 border-t border-gray-100">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-200 ${
                isOutOfStock 
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-emerald-700 hover:shadow-lg active:scale-[0.98]'
              }`}
            >
              <ShoppingCart size={20} />
              {isOutOfStock ? 'Stok Habis' : 'Masukkan Keranjang'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetailModal;
