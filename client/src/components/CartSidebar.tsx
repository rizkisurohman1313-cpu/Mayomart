import React, { useEffect, useRef } from 'react';
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight, Tag, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import ProductImage from './ProductImage';

const CartSidebar: React.FC = () => {
  const {
    isCartOpen,
    toggleCart,
    closeCart,
    cartItems,
    updateQuantity,
    removeFromCart,
    cartTotal,
    cartSavings,
    setIsCheckoutOpen,
  } = useCart();
  const { user, openAuthModal } = useAuth();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) closeCart();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isCartOpen, closeCart]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isCartOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  const shippingThreshold = 100000;
  const remainingForFreeShipping = Math.max(0, shippingThreshold - cartTotal);
  const progressPct = Math.min(100, (cartTotal / shippingThreshold) * 100);

  const handleCheckoutClick = () => {
    closeCart();
    if (!user) {
      openAuthModal('signin', { pendingCheckout: true });
      return;
    }
    setIsCheckoutOpen(true);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black z-50 transition-opacity duration-300 ${
          isCartOpen ? 'opacity-50 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleCart}
      />

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag size={20} className="text-primary" />
            Keranjang Belanja
            {cartItems.length > 0 && (
              <span className="bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={toggleCart}
            className="text-gray-400 hover:text-gray-700 p-1.5 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-emerald-50/80 border-b border-emerald-100">
            {remainingForFreeShipping > 0 ? (
              <p className="text-xs text-emerald-800 mb-1.5">
                🚚 Tambah <strong>Rp {remainingForFreeShipping.toLocaleString('id-ID')}</strong> lagi
                untuk Gratis Ongkir!
              </p>
            ) : (
              <p className="text-xs text-emerald-700 font-semibold mb-1.5">
                🎉 Selamat! Kakak mendapat Gratis Ongkir!
              </p>
            )}
            <div className="w-full bg-emerald-200/70 rounded-full h-1.5">
              <div
                className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 px-8">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag size={40} className="text-gray-300" />
              </div>
              <p className="font-semibold text-gray-500 text-lg mb-1">Keranjang Kosong</p>
              <p className="text-sm text-center">Yuk tambahkan produk favorit Kakak ke keranjang!</p>
              <button
                type="button"
                onClick={toggleCart}
                className="mt-6 bg-primary text-white font-semibold py-2.5 px-6 rounded-full hover:bg-emerald-700 transition-colors"
              >
                Mulai Belanja
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors"
                >
                  <ProductImage
                    product={item}
                    className="w-16 h-16 object-contain p-1 rounded-lg bg-white border border-gray-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2 pr-2">
                      {item.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">{item.weightOrSize}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <p className="text-primary font-bold text-sm">
                        Rp {item.price.toLocaleString('id-ID')}
                      </p>
                      {item.originalPrice && item.originalPrice > item.price && (
                        <span className="text-[11px] text-gray-400 line-through">
                          Rp {item.originalPrice.toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      {/* Quantity control */}
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-primary hover:text-white transition-colors"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-primary hover:text-white transition-colors"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        aria-label="Hapus"
                      >
                        <Trash2 size={15} />
                      </button>
                      {/* Subtotal per item */}
                      <span className="ml-auto text-xs font-semibold text-gray-600">
                        Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t bg-white p-5 space-y-3">
            {/* Promo code row */}
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <Tag size={14} className="text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Masukkan kode voucher..."
                  className="bg-transparent text-xs flex-1 outline-none text-gray-700 placeholder-gray-400"
                />
              </div>
              <button
                type="button"
                className="bg-gray-800 text-white text-xs font-semibold px-4 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Pakai
              </button>
            </div>

            {/* Total */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} item)</span>
                <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>
              {cartSavings > 0 && (
                <div className="flex justify-between text-xs font-semibold text-emerald-600">
                  <span>Hemat Subsidi Silang</span>
                  <span>- Rp {cartSavings.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-500">
                <span>Ongkos Kirim</span>
                <span
                  className={cartTotal >= shippingThreshold ? 'text-green-600 font-semibold' : ''}
                >
                  {cartTotal >= shippingThreshold ? 'GRATIS' : 'Dihitung saat checkout'}
                </span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-dashed">
                <span>Total</span>
                <span className="text-primary">Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {!user && (
              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 pt-0.5">
                <Lock size={12} className="text-primary" />
                Masuk akun diperlukan untuk checkout (keranjang tetap tersimpan)
              </p>
            )}

            <button
              type="button"
              onClick={handleCheckoutClick}
              className="w-full bg-primary text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:bg-emerald-700 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              {user ? '🛒 Bayar Sekarang' : '🔐 Masuk & Checkout'}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartSidebar;
