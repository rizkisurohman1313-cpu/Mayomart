import { useState, useEffect } from 'react';
import type { Product } from '../types';

export const useAIPricing = (initialProducts: Product[]) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    // Wait until products are loaded
    if (initialProducts.length === 0) return;

    // Run immediately once
    const runAIEngine = () => {
      let subsidyWallet = 0;
      const newLogs: string[] = [];

      // 1. Calculate Premium Markups
      const pass1 = initialProducts.map(p => {
        const originalPrice = p.originalPrice || p.price;
        let aiAdjustedPrice = originalPrice;
        let isSubsidized = false;

        if (p.tier === 'premium') {
          // Dynamic markup: +5% to +10%
          const markupPercent = 5 + Math.random() * 5;
          const markupAmount = originalPrice * (markupPercent / 100);
          aiAdjustedPrice = Math.round(originalPrice + markupAmount);
          subsidyWallet += markupAmount;
          
          if (Math.random() > 0.5) {
            newLogs.push(`🤖 AI Update: Menyesuaikan harga ${p.name} berdasarkan tren permintaan otomatis.`);
          }
        }

        return { ...p, aiAdjustedPrice, isSubsidized, originalPrice };
      });

      // 2. Distribute Subsidies to Essentials
      const essentialProducts = pass1.filter(p => p.tier === 'essential');
      if (essentialProducts.length > 0 && subsidyWallet > 0) {
        const subsidyPerEssential = subsidyWallet / essentialProducts.length;

        pass1.forEach(p => {
          if (p.tier === 'essential') {
            const originalPrice = p.originalPrice || p.price;
            // Target -10% to -20% max discount based on wallet
            const maxDiscount = originalPrice * 0.20;
            const appliedSubsidy = Math.min(subsidyPerEssential, maxDiscount);

            p.aiAdjustedPrice = Math.round(originalPrice - appliedSubsidy);
            p.isSubsidized = true;
            p.price = p.aiAdjustedPrice; // Override main price for Cart compatibility

            if (Math.random() > 0.3) {
              newLogs.push(`🤖 AI Update: Menurunkan harga ${p.name} sebesar Rp ${Math.round(appliedSubsidy).toLocaleString('id-ID')} dari dana subsidi...`);
            }
          } else {
             p.price = p.aiAdjustedPrice!; // Update premium price too
          }
        });
      }

      setProducts(pass1);
      setLogs(newLogs.length > 0 ? newLogs : [`🤖 AI Engine: Memantau stabilitas harga secara real-time...`]);
    };

    runAIEngine();

    // AI continuously optimizes every 12 seconds
    const interval = setInterval(runAIEngine, 12000);

    return () => clearInterval(interval);
  }, [initialProducts]);

  return { products, logs };
};
