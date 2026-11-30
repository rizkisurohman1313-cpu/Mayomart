import React from 'react';
import type { Category } from '../types';
import { Cookie, Coffee, Wheat, Home, Smile, ShoppingBag, type LucideIcon } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Cookie,
  Coffee,
  Wheat,
  Home,
  Smile,
  ShoppingBag,
};

interface CategoriesProps {
  categories: Category[];
}

const Categories: React.FC<CategoriesProps> = ({ categories }) => {
  const { selectedCategoryId, setSelectedCategoryId, setSearchQuery } = useCart();

  const handleCategoryClick = (category: Category) => {
    if (selectedCategoryId === category.id) {
      // Deselect
      setSelectedCategoryId('');
    } else {
      setSelectedCategoryId(category.id);
      setSearchQuery(''); // clear text search when picking a category
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
      <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight mb-8">Kategori Pilihan</h2>
      <div className="flex space-x-6 overflow-x-auto pb-6 scrollbar-hide">
        {categories.map((category) => {
          const IconComponent = CATEGORY_ICONS[category.iconName] || ShoppingBag;
          const isSelected = selectedCategoryId === category.id;

          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category)}
              className="flex flex-col items-center flex-shrink-0 group w-24 focus:outline-none"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm transition-all duration-300 transform group-hover:-translate-y-1 group-active:scale-95 ${
                isSelected
                  ? 'bg-gradient-to-br from-primary to-orange-500 text-white shadow-lg shadow-primary/30 ring-2 ring-primary ring-offset-2'
                  : 'bg-white border border-slate-200/60 text-primary group-hover:bg-primary/5 group-hover:shadow-md'
              }`}>
                <IconComponent size={28} strokeWidth={1.5} />
              </div>
              <span className={`mt-4 text-sm text-center font-medium transition-colors ${
                isSelected ? 'text-primary font-bold' : 'text-slate-600 group-hover:text-primary'
              }`}>
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
