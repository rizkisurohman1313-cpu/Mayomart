import React, { useState } from 'react';
import { ArrowLeft, ShoppingCart, Info, Package, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

const ProductDetailView: React.FC = () => {
  const { selectedProduct, setSelectedProduct, addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  if (!selectedProduct) return null;

  const isOutOfStock = selectedProduct.stock === 0;

  const handleAddToCart = () => {
    if (!isOutOfStock && !justAdded) {
      addToCart(selectedProduct);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <button 
        onClick={() => setSelectedProduct(null)}
        className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 transition-colors font-semibold"
      >
        <ArrowLeft size={20} />
        Kembali ke Beranda
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
        
        {/* Image Section */}
        <div className="w-full md:w-1/2 bg-white relative flex items-center justify-center p-8 lg:p-12 border-b md:border-b-0 md:border-r border-gray-100">
          <ProductImage
            product={selectedProduct}
            className="w-full max-w-[400px] aspect-square object-contain hover:scale-105 transition-transform duration-500"
          />
          {selectedProduct.isSubsidized && (
            <div className="absolute top-6 left-6 bg-rose-600 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
              <span>✨</span> Harga Spesial
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col">
          <div className="mb-3">
            <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-md inline-block">
              {selectedProduct.weightOrSize}
            </span>
          </div>
          
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
            {selectedProduct.name}
          </h1>

          <div className="mb-8">
            {selectedProduct.isSubsidized && selectedProduct.originalPrice ? (
              <div className="flex flex-col">
                <span className="text-lg text-gray-400 line-through decoration-red-400">
                  Rp {selectedProduct.originalPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-green-600 font-bold text-4xl lg:text-5xl flex items-center gap-2 mt-1">
                  Rp {selectedProduct.price.toLocaleString('id-ID')}
                </span>
              </div>
            ) : (
              <p className="text-primary font-bold text-4xl lg:text-5xl">
                Rp {selectedProduct.price.toLocaleString('id-ID')}
              </p>
            )}
          </div>

          <div className="space-y-6 mb-10">
            <div>
              <h4 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-2">
                <Info size={18} className="text-gray-400" />
                Deskripsi Produk
              </h4>
              <p className="text-gray-600 leading-relaxed text-base">
                {selectedProduct.description || "Belum ada deskripsi untuk produk ini."}
              </p>
            </div>
            
            <div className="flex items-center gap-4 py-4 px-5 bg-gray-50 rounded-xl border border-gray-100 w-fit">
              <div className="flex items-center gap-3 text-base">
                <Package size={20} className="text-gray-500" />
                <span className="text-gray-700">Stok Tersedia:</span>
                <strong className={isOutOfStock ? "text-red-500 text-lg" : "text-gray-900 text-lg"}>
                  {selectedProduct.stock} pcs
                </strong>
              </div>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="mt-auto">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full py-4 px-8 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-200 ${
                isOutOfStock 
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : justAdded
                  ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                  : 'bg-primary text-white hover:bg-emerald-700 hover:shadow-xl shadow-primary/30 active:scale-[0.98]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check size={24} />
                  Berhasil Ditambahkan!
                </>
              ) : isOutOfStock ? (
                <>
                  <ShoppingCart size={24} />
                  Maaf, Stok Habis
                </>
              ) : (
                <>
                  <ShoppingCart size={24} />
                  Masukkan Keranjang
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetailView;
