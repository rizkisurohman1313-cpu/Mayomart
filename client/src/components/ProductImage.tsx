import React, { useState } from 'react';
import type { Product } from '../types';

/**
 * Gambar fallback standar e-commerce ritel (ikon kemasan/keranjang minimalis
 * di atas latar netral bersih, tanpa kotak teks warna-warni).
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
 * ke gambar placeholder standar ritel yang rapi.
 */
const ProductImage: React.FC<ProductImageProps> = ({ product, ...imgProps }) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const useFallback = !product.imageUrl || failedUrl === product.imageUrl;

  return (
    <img
      {...imgProps}
      src={useFallback ? RETAIL_FALLBACK_SVG : product.imageUrl}
      alt={product.name}
      loading="lazy"
      onError={() => {
        if (product.imageUrl && failedUrl !== product.imageUrl) {
          setFailedUrl(product.imageUrl);
        }
      }}
    />
  );
};

export default ProductImage;
