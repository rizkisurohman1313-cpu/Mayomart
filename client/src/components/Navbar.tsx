import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  ShoppingBag,
  Menu,
  X,
  LogIn,
  LogOut,
  ClipboardList,
  MapPin,
  ChevronDown,
  Truck,
  Sparkles,
  Check,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';

const DELIVERY_STORAGE_KEY = 'mayomart_delivery_location';
const PRESET_LOCATIONS = ['Rumah Saya', 'Kantor', 'Kost / Apartemen'];

function loadSavedLocation(): string {
  try {
    const saved = localStorage.getItem(DELIVERY_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : 'Rumah Saya';
  } catch {
    return 'Rumah Saya';
  }
}

const Navbar: React.FC = () => {
  const {
    cartCount,
    toggleCart,
    searchQuery,
    setSearchQuery,
    setSelectedCategoryId,
    setSelectedProduct,
  } = useCart();
  const { user, authLoading, openAuthModal, setIsOrderHistoryOpen, signOut } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState<string>(loadSavedLocation);
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [customLocation, setCustomLocation] = useState('');

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setSelectedProduct(null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedProduct(null);
    if (searchQuery.trim()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const selectDeliveryLocation = (loc: string) => {
    const trimmed = loc.trim();
    if (!trimmed) return;
    setDeliveryLocation(trimmed);
    setLocationMenuOpen(false);
    setCustomLocation('');
    try {
      localStorage.setItem(DELIVERY_STORAGE_KEY, trimmed);
    } catch {
      // Ignore storage quota errors
    }
  };

  const userInitial = user?.fullName
    ? user.fullName.trim().charAt(0).toUpperCase()
    : user?.email
      ? user.email.trim().charAt(0).toUpperCase()
      : 'M';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur transition-all duration-200">
      {/* Primary Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 sm:h-[68px] items-center gap-3">
          {/* Left: Mobile Menu & Brand Logo */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="sm:hidden p-2 text-slate-600 hover:text-emerald-600 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
              aria-label="Menu Navigasi"
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('');
                setSelectedProduct(null);
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex-shrink-0 flex items-center gap-2.5 cursor-pointer select-none group"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200">
                <ShoppingBag size={20} strokeWidth={2.2} />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight leading-none text-slate-900">
                  <span className="text-emerald-600">Mayo</span>Mart
                </span>
                <span className="hidden lg:inline text-[10px] font-medium text-slate-400 tracking-wide mt-0.5">
                  Belanja Segar & Hemat
                </span>
              </div>
            </div>
          </div>

          {/* Center: Pill Search Bar (Desktop & Tablet) */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-xl mx-2 lg:mx-6 hidden sm:block"
          >
            <div className="group flex items-center rounded-full bg-slate-50 border border-slate-200 focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all duration-200 pl-4 pr-1.5 py-1">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 px-3 py-1.5 outline-none"
                placeholder="Cari sayur segar, sembako, minuman..."
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 mr-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                  aria-label="Bersihkan pencarian"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-1.5 rounded-full transition-colors flex-shrink-0 shadow-sm"
              >
                Cari
              </button>
            </div>
          </form>

          {/* Right: Auth Controls & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {!authLoading && (
              <>
                {user ? (
                  <div className="hidden sm:flex items-center gap-1.5 lg:gap-2">
                    <button
                      type="button"
                      onClick={() => setIsOrderHistoryOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700 bg-slate-100/90 hover:bg-emerald-50 border border-transparent hover:border-emerald-200/70 px-3 py-2 rounded-full transition-all"
                      title="Lihat Riwayat Pesanan"
                    >
                      <ClipboardList size={15} className="text-emerald-600" />
                      <span className="hidden md:inline">Riwayat Pesanan</span>
                      <span className="md:hidden">Riwayat</span>
                    </button>

                    <div
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-slate-50 border border-slate-200/80"
                      title={`${user.fullName} (${user.email})`}
                    >
                      <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                        {userInitial}
                      </div>
                      <div className="hidden lg:flex flex-col leading-tight max-w-[136px]">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {user.fullName}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">{user.email}</span>
                      </div>
                      <span className="lg:hidden text-xs font-semibold text-slate-700 max-w-[84px] truncate">
                        {user.fullName}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void signOut();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-2 rounded-full transition-colors"
                      title="Keluar dari akun"
                    >
                      <LogOut size={15} />
                      <span className="hidden xl:inline">Keluar</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 font-bold text-xs sm:text-sm px-3.5 sm:px-4 py-2 rounded-full transition-all duration-200"
                  >
                    <LogIn size={15} />
                    <span>Masuk</span>
                  </button>
                )}
              </>
            )}

            {/* Mobile Signed-In Quick History Icon */}
            {!authLoading && user && (
              <button
                type="button"
                onClick={() => setIsOrderHistoryOpen(true)}
                className="sm:hidden text-slate-600 hover:text-emerald-700 p-2 rounded-full hover:bg-emerald-50 transition-colors"
                aria-label="Riwayat Pesanan"
                title="Riwayat Pesanan"
              >
                <ClipboardList size={20} />
              </button>
            )}

            {/* Cart Trigger */}
            <button
              type="button"
              className="relative p-2.5 rounded-full bg-slate-100/80 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200/60 hover:border-emerald-200 transition-all"
              onClick={toggleCart}
              aria-label="Keranjang Belanja"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-extrabold leading-none text-white bg-emerald-600 ring-2 ring-white rounded-full animate-bounce-once">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Pill Search Bar */}
        <form onSubmit={handleSearchSubmit} className="sm:hidden pb-3">
          <div className="flex items-center rounded-full bg-slate-50 border border-slate-200 focus-within:border-emerald-500 focus-within:bg-white pl-3.5 pr-1 py-1 transition-all">
            <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 px-2.5 py-1 outline-none"
              placeholder="Cari produk harian..."
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600"
                aria-label="Bersihkan pencarian"
              >
                <X size={14} />
              </button>
            )}
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition-colors flex-shrink-0"
            >
              Cari
            </button>
          </div>
        </form>

        {/* Mobile Collapsible Account Panel */}
        {mobileMenuOpen && (
          <div className="sm:hidden pb-4 pt-2 border-t border-slate-200/60 space-y-2.5 animate-fade-in">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-2 py-1.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center">
                    {userInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-800 truncate">{user.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsOrderHistoryOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
                >
                  <ClipboardList size={17} className="text-emerald-600" />
                  Riwayat Pesanan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOut();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <LogOut size={17} />
                  Keluar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signin');
                  }}
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold text-center transition-colors"
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signup');
                  }}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold text-center transition-colors"
                >
                  Daftar Akun
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Secondary Delivery-Info Sub-Bar */}
      <div className="border-t border-slate-100 bg-slate-50/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs relative">
          {/* Delivery Location Quick Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLocationMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 py-1 rounded-full transition-colors"
            >
              <MapPin size={13} className="text-emerald-600 flex-shrink-0" />
              <span className="text-slate-500">Dikirim ke:</span>
              <strong className="font-bold text-slate-800 max-w-[160px] sm:max-w-[240px] truncate">
                {deliveryLocation}
              </strong>
              <ChevronDown
                size={13}
                className={`text-slate-400 transition-transform ${
                  locationMenuOpen ? 'rotate-180 text-emerald-600' : ''
                }`}
              />
            </button>

            {locationMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-3 z-50 animate-fade-in">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1.5">
                  Pilih Lokasi Pengiriman
                </p>
                <div className="space-y-1">
                  {PRESET_LOCATIONS.map((preset) => {
                    const active = deliveryLocation === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => selectDeliveryLocation(preset)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <MapPin
                            size={13}
                            className={active ? 'text-emerald-600' : 'text-slate-400'}
                          />
                          {preset}
                        </span>
                        {active && <Check size={14} className="text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    selectDeliveryLocation(customLocation);
                  }}
                  className="mt-2.5 pt-2.5 border-t border-slate-100 flex gap-1.5"
                >
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="Atau ketik lokasi lain..."
                    className="flex-1 text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={!customLocation.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Simpan
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Promo / Free Delivery Highlight */}
          <div className="hidden sm:flex items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Truck size={13} className="text-emerald-600" />
              <span>
                <strong className="text-emerald-700">Gratis Ongkir</strong> min. Rp 100.000
              </span>
            </span>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 font-medium text-teal-700">
              <Sparkles size={12} className="text-emerald-600" />
              Subsidi Silang Harga Spesial Aktif
            </span>
          </div>

          <span className="sm:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <Truck size={12} className="text-emerald-600" />
            Gratis Ongkir ≥ 100rb
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
