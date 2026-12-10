import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronLeft, ArrowRight, Leaf } from 'lucide-react';

const banners = [
  {
    id: 1,
    badge: 'FRESH & HEALTHY',
    title: 'Festival Buah & Sayur Segar',
    desc: 'Panen terbaik langsung dari petani lokal setiap pagi. Kualitas segar terjamin dengan harga hemat bersubsidi hingga 20%!',
    img: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&q=80&w=900&h=500',
    gradient: 'from-emerald-900 via-emerald-800 to-teal-700',
  },
  {
    id: 2,
    badge: 'SUBSIDI SILANG PINTAR',
    title: 'Belanja Sembako Harian Lebih Hemat',
    desc: 'Kebutuhan pokok keluarga disubsidi otomatis setiap hari. Nikmati Gratis Ongkir untuk belanja mulai Rp 100.000!',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=900&h=500',
    gradient: 'from-emerald-800 via-teal-800 to-cyan-800',
  },
  {
    id: 3,
    badge: 'PENGIRIMAN CEPAT',
    title: 'Kebutuhan Rumah & Dapur Lengkap',
    desc: 'Pesan praktis dari rumah, diantar kurir instan dalam 1–2 jam dengan jaminan produk segar dan orisinal.',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=900&h=500',
    gradient: 'from-teal-900 via-emerald-800 to-emerald-700',
  },
];

const Hero: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleNext = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % banners.length);
    window.setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating]);

  const handlePrev = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
    window.setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      handleNext();
    }, 5500);
    return () => window.clearInterval(timer);
  }, [handleNext]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 animate-slide-up">
      <div className="relative rounded-3xl overflow-hidden h-[320px] sm:h-[380px] shadow-lg shadow-emerald-950/10 border border-emerald-900/10 group">
        {/* Banner Carousel Track */}
        <div
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner) => (
            <div
              key={banner.id}
              className={`min-w-full h-full relative bg-gradient-to-br ${banner.gradient} flex items-center overflow-hidden`}
            >
              {/* Layered Soft Ambient Glows */}
              <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-teal-300/10 blur-3xl pointer-events-none" />

              {/* Left Copy Block */}
              <div className="relative z-10 px-7 sm:px-14 py-8 text-white max-w-xl w-full flex flex-col justify-center">
                <span className="self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/15 backdrop-blur-md border border-white/25 text-emerald-50 text-[11px] font-bold rounded-full uppercase tracking-widest mb-4 shadow-sm">
                  <Leaf size={12} className="text-emerald-200" />
                  {banner.badge}
                </span>

                <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold mb-3.5 leading-[1.12] tracking-tight text-white">
                  {banner.title}
                </h1>

                <p className="text-xs sm:text-base mb-7 text-emerald-50/90 leading-relaxed max-w-md">
                  {banner.desc}
                </p>

                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 480, behavior: 'smooth' })}
                  className="self-start inline-flex items-center gap-2 bg-white hover:bg-emerald-50 text-emerald-700 font-bold text-sm py-3 px-7 rounded-full shadow-lg shadow-emerald-950/20 hover:-translate-y-0.5 transition-all duration-200 group/cta"
                >
                  <span>Belanja Sekarang</span>
                  <ArrowRight
                    size={16}
                    className="group-hover/cta:translate-x-1 transition-transform"
                  />
                </button>
              </div>

              {/* Right Masked Visual */}
              <div
                className="hidden md:block absolute right-0 top-0 h-full w-[52%] opacity-95 transition-transform duration-700 group-hover:scale-[1.03]"
                style={{
                  backgroundImage: `url(${banner.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  maskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
                }}
              />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Slide sebelumnya"
          className="absolute left-3.5 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/25 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Slide berikutnya"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/25 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200"
        >
          <ChevronRight size={20} />
        </button>

        {/* Interactive Carousel Dots */}
        <div className="absolute bottom-4 left-7 sm:left-14 flex items-center gap-2 z-20">
          {banners.map((banner, idx) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Pilih banner ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentIndex === idx
                  ? 'w-7 bg-white shadow-sm'
                  : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
