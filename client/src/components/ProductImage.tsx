import React, { useState } from 'react';
import type { Product } from '../types';
import { PLACEHOLDER_PRODUCT_IMAGE } from '../data/productImages';

/**
 * Fallback SVG sekunder apabila file /images/placeholder-product.jpg
 * juga gagal dimuat (mencegah infinite onError loop).
 */
const RETAIL_FALLBACK_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="none">
    <rect width="400" height="400" fill="#F8FAFC"/>
    <rect x="136" y="132" width="128" height="128" rx="20" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
    <path d="M168 176H232L224 232H176L168 176Z" stroke="#94A3B8" stroke-width="4" stroke-linejoin="round"/>
    <path d="M184 176V166C184 157.163 191.163 150 200 150C208.837 150 216 157.163 216 166V176" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="188" cy="194" r="3" fill="#94A3B8"/>
    <circle cx="212" cy="194" r="3" fill="#94A3B8"/>
  </svg>`
)}`;

interface ProductImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  product: Pick<Product, 'name' | 'imageUrl'>;
}

/**
 * Komponen gambar produk dengan fallback otomatis melalui onError
 * ke /images/placeholder-product.jpg agar gambar rusak tidak pernah tampil.
 */
const ProductImage: React.FC<ProductImageProps> = ({ product, ...imgProps }) => {
  const [fallbackLevel, setFallbackLevel] = useState<0 | 1 | 2>(0);
  const [prevUrl, setPrevUrl] = useState<string>(product.imageUrl);

  if (prevUrl !== product.imageUrl) {
    setPrevUrl(product.imageUrl);
    setFallbackLevel(0);
  }

  let resolvedSrc = product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE;
  if (fallbackLevel === 1) {
    resolvedSrc = PLACEHOLDER_PRODUCT_IMAGE;
  } else if (fallbackLevel >= 2) {
    resolvedSrc = RETAIL_FALLBACK_SVG;
  }

  return (
    <img
      {...imgProps}
      src={resolvedSrc}
      alt={product.name}
      loading="lazy"
      onError={() => {
        setFallbackLevel((lvl) => {
          if (lvl === 0 && resolvedSrc !== PLACEHOLDER_PRODUCT_IMAGE) return 1;
          return 2;
        });
      }}
    />
  );
};

export default ProductImage;
