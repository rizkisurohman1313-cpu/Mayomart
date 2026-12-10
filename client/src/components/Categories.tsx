import React from 'react';
import type { Category } from '../types';
import {
  Cookie,
  Coffee,
  Wheat,
  Home,
  Smile,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Cookie,
  Coffee,
  Wheat,
  Home,
  Smile,
  ShoppingBag,
};

interface CategoryPalette {
  card: string;
  iconWrap: string;
  subtitle: string;
}

/**
 * Palet warna pastel non-oranye untuk setiap kategori utama MayoMart
 */
const CATEGORY_STYLES: Record<string, CategoryPalette> = {
  // Makanan Ringan: soft emerald/mint
  c1: {
    card: 'bg-emerald-50/80 text-emerald-800 border-emerald-200/70 hover:bg-emerald-50 hover:border-emerald-300',
    iconWrap: 'bg-white text-emerald-600 border-emerald-200/60',
    subtitle: 'Snack & Biskuit',
  },
  // Minuman: soft sky/cyan
  c2: {
    card: 'bg-sky-50/80 text-sky-800 border-sky-200/70 hover:bg-sky-50 hover:border-sky-300',
    iconWrap: 'bg-white text-sky-600 border-sky-200/60',
    subtitle: 'Segar & Harian',
  },
  // Sembako: soft teal
  c3: {
    card: 'bg-teal-50/80 text-teal-800 border-teal-200/70 hover:bg-teal-50 hover:border-teal-300',
    iconWrap: 'bg-white text-teal-600 border-teal-200/60',
    subtitle: 'Bahan Pokok',
  },
  // Kebutuhan Rumah: soft indigo/blue
  c4: {
    card: 'bg-indigo-50/80 text-indigo-800 border-indigo-200/70 hover:bg-indigo-50 hover:border-indigo-300',
    iconWrap: 'bg-white text-indigo-600 border-indigo-200/60',
    subtitle: 'Bersih & Rapi',
  },
  // Perawatan Diri: soft violet/purple
  c5: {
    card: 'bg-violet-50/80 text-violet-800 border-violet-200/70 hover:bg-violet-50 hover:border-violet-300',
    iconWrap: 'bg-white text-violet-600 border-violet-200/60',
    subtitle: 'Mandi & Kulit',
  },
};

const DEFAULT_STYLE: CategoryPalette = {
  card: 'bg-emerald-50/80 text-emerald-800 border-emerald-200/70 hover:bg-emerald-50 hover:border-emerald-300',
  iconWrap: 'bg-white text-emerald-600 border-emerald-200/60',
  subtitle: 'Pilihan Terbaik',
};

interface CategoriesProps {
  categories: Category[];
}

const Categories: React.FC<CategoriesProps> = ({ categories }) => {
  const { selectedCategoryId, setSelectedCategoryId, setSearchQuery } = useCart();

  const handleCategoryClick = (category: Category) => {
    if (selectedCategoryId === category.id) {
      setSelectedCategoryId('');
    } else {
      setSelectedCategoryId(category.id);
      setSearchQuery('');
      window.scrollTo({ top: 380, behavior: 'smooth' });
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-6 rounded-full bg-emerald-600" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Kategori Pilihan
          </h2>
        </div>
        {selectedCategoryId && (
          <button
            type="button"
            onClick={() => setSelectedCategoryId('')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full transition-colors"
          >
            Semua Kategori
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map((category) => {
          const IconComponent = CATEGORY_ICONS[category.iconName] || ShoppingBag;
          const isSelected = selectedCategoryId === category.id;
          const palette = CATEGORY_STYLES[category.id] ?? DEFAULT_STYLE;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategoryClick(category)}
              className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none ${
                palette.card
              } ${
                isSelected
                  ? 'ring-2 ring-emerald-600 ring-offset-2 shadow-md'
                  : 'shadow-[0_2px_10px_rgb(15,23,42,0.02)]'
              }`}
            >
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center flex-shrink-0 shadow-sm transition-transform duration-200 ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 scale-105'
                    : palette.iconWrap
                }`}
              >
                <IconComponent size={22} strokeWidth={1.9} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug truncate">{category.name}</p>
                <p className="text-[11px] opacity-75 font-medium truncate mt-0.5">
                  {palette.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default Categories;
