import React from 'react';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Navbar: React.FC = () => {
  const { cartCount, toggleCart, searchQuery, setSearchQuery, setSelectedCategoryId, setSelectedProduct } = useCart();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setSelectedProduct(null);
  };

  return (
    <nav className="glass sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo & Mobile Menu */}
          <div className="flex items-center">
            <button 
              onClick={() => alert('Fitur Menu Navigasi sedang dalam pengembangan! 🚧')}
              className="sm:hidden p-2 text-gray-600 hover:text-primary transition-colors focus:outline-none"
            >
              <Menu size={24} />
            </button>
            <div 
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('');
                setSelectedProduct(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex-shrink-0 flex items-center ml-2 sm:ml-0 cursor-pointer select-none"
            >
              <span className="font-bold text-2xl text-primary tracking-tight">
                Mayo<span className="text-gray-800">Mart</span>
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl px-4 hidden sm:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="block w-full pl-12 pr-10 py-2.5 sm:text-sm border border-slate-200/60 rounded-full bg-slate-100/50 backdrop-blur-sm transition-all duration-300 focus:bg-white focus:border-primary/50 focus:ring-4 focus:ring-primary/10 outline-none shadow-inner"
                placeholder="Cari produk harian Kakak disini..."
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <span className="text-lg leading-none">&times;</span>
                </button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => alert('Fitur Profil Pengguna akan segera hadir! 🚧')}
              className="text-gray-600 hover:text-primary transition-colors p-2 hidden sm:block rounded-full hover:bg-gray-100 focus:outline-none"
            >
              <User size={22} />
            </button>
            <button
              className="text-gray-600 hover:text-primary transition-colors p-2 relative rounded-full hover:bg-gray-100"
              onClick={toggleCart}
              aria-label="Keranjang Belanja"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-xs font-bold leading-none text-white bg-primary rounded-full transform translate-x-1 -translate-y-1 transition-all duration-300 scale-100 animate-bounce-once">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden pb-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="block w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-full bg-gray-100 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              placeholder="Cari produk..."
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <span className="text-lg leading-none">&times;</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
