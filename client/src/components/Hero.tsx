import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

const banners = [
  {
    id: 1,
    badge: 'Promo Spesial',
    title: 'Belanja Bulanan Lebih Hemat di Mayo Mart!',
    desc: 'Diskon hingga 50% untuk kebutuhan sembako dan perawatan diri. Gratis ongkir tanpa minimum belanja!',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800&h=400',
    gradient: 'from-primary to-orange-500'
  },
  {
    id: 2,
    badge: 'Fresh & Healthy',
    title: 'Festival Buah & Sayur Segar 🥗',
    desc: 'Dikirim langsung dari petani lokal. Diskon 20% khusus untuk akhir pekan ini!',
    img: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&q=80&w=800&h=400',
    gradient: 'from-green-600 to-emerald-400'
  },
  {
    id: 3,
    badge: 'Kebutuhan Si Kecil',
    title: 'Promo Susu & Perlengkapan Bayi 🍼',
    desc: 'Dapatkan penawaran Beli 2 Gratis 1 untuk semua varian susu formula merk pilihan.',
    img: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&q=80&w=800&h=400',
    gradient: 'from-blue-600 to-sky-400'
  }
];

const Hero: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleNext = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % banners.length);
    setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating]);

  const handlePrev = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
    setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating]);

  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [handleNext]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 animate-slide-up">
      <div className="relative rounded-3xl overflow-hidden h-[340px] sm:h-[400px] shadow-[0_20px_50px_rgb(0,0,0,0.1)] group">
        
        {/* Banner Carousel */}
        <div 
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner) => (
            <div 
              key={banner.id}
              className={`min-w-full h-full relative bg-gradient-to-r ${banner.gradient} flex items-center`}
            >
              <div className="absolute inset-0 bg-black opacity-20"></div>
              
              <div className="relative z-10 p-8 sm:p-14 text-white max-w-lg w-full flex flex-col justify-center">
                <span className="self-start px-4 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold rounded-full uppercase tracking-widest mb-5 inline-block shadow-sm">
                  {banner.badge}
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold mb-4 leading-[1.1] drop-shadow-lg text-white">
                  {banner.title}
                </h1>
                <p className="text-sm sm:text-lg mb-8 text-white/90 drop-shadow-md font-light leading-relaxed">
                  {banner.desc}
                </p>
                <button
                  onClick={() => window.scrollTo({ top: 450, behavior: 'smooth' })}
                  className="self-start bg-white text-slate-900 font-bold py-3 px-8 rounded-full shadow-[0_8px_20px_rgb(255,255,255,0.3)] hover:scale-105 hover:shadow-[0_10px_25px_rgb(255,255,255,0.4)] transition-all duration-300"
                >
                  Belanja Sekarang
                </button>
              </div>

              {/* Graphic */}
              <div 
                className="hidden md:block absolute right-0 top-0 h-full w-1/2 opacity-90 transition-transform duration-700 hover:scale-105" 
                style={{ 
                  backgroundImage: `url(${banner.img})`, 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center', 
                  maskImage: 'linear-gradient(to right, transparent, black 40%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent, black 40%)'
                }}
              />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button 
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
        >
          <ChevronRight size={24} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-y-1/2 flex gap-2">
          {banners.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 shadow-sm ${currentIndex === idx ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
};

export default Hero;
