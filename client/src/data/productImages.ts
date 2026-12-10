/**
 * Centralized product image asset mapping for Mayomart.
 * All product images are served locally from `client/public/images/`.
 */

export const PLACEHOLDER_PRODUCT_IMAGE = '/images/placeholder-product.jpg';

export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  // ─── SEMBAKO (c3) ─────────────────────────────────────
  p1: '/images/indomie-goreng-spesial.jpg',
  p2: '/images/beras-setra-ramos-5kg.jpg',
  p3: '/images/minyak-goreng-bimoli-2l.jpg',
  p9: '/images/gula-pasir-gulaku-1kg.jpg',
  p10: '/images/tepung-terigu-segitiga-biru.jpg',
  p11: '/images/mie-sedaap-goreng.jpg',
  p12: '/images/telur-ayam-kampung.jpg',
  p13: '/images/kecap-manis-abc-sedang.jpg',
  p14: '/images/garam-dapur-refina.jpg',
  p15: '/images/susu-ultra-milk-full-cream.jpg',
  p43: '/images/bawang-merah-brebes.jpg',
  p44: '/images/cabe-merah-keriting.jpg',
  p45: '/images/blue-band-margarin-serbaguna.jpg',

  // ─── MAKANAN RINGAN (c1) ─────────────────────────────
  p4: '/images/chitato-sapi-panggang.jpg',
  p8: '/images/sari-roti-tawar-spesial.jpg',
  p16: '/images/taro-net-snack-sapi.jpg',
  p17: '/images/biskuit-oreo-vanilla.jpg',
  p18: '/images/cokelat-silverqueen-cashew.jpg',
  p19: '/images/kacang-dua-kelinci-original.jpg',
  p20: '/images/wafer-tango-original.jpg',
  p21: '/images/piattos-keju.jpg',
  p46: '/images/lays-rasa-rumput-laut.jpg',
  p47: '/images/biskuit-roma-kelapa.jpg',

  // ─── MINUMAN (c2) ─────────────────────────────────────
  p5: '/images/teh-pucuk-harum-350ml.jpg',
  p22: '/images/aqua-air-mineral-600ml.jpg',
  p23: '/images/pocari-sweat-isotonic.jpg',
  p24: '/images/good-day-cappuccino.jpg',
  p25: '/images/floridina-orange.jpg',
  p26: '/images/coca-cola-can.jpg',
  p27: '/images/susu-kental-manis-frisian-flag.jpg',
  p28: '/images/es-teh-indonesia.jpg',
  p48: '/images/susu-beruang-bear-brand.jpg',
  p49: '/images/yakult-minuman-probiotik.jpg',

  // ─── KEBUTUHAN RUMAH (c4) ─────────────────────────────
  p6: '/images/rinso-anti-noda-700g.jpg',
  p29: '/images/sabun-cuci-piring-sunlight-lemon.jpg',
  p30: '/images/baygon-aerosol-roach-mosquito.jpg',
  p31: '/images/tisu-paseo-soft-pack.jpg',
  p32: '/images/pembersih-lantai-wipol-pinus.jpg',
  p33: '/images/kantong-plastik-kresek-putih.jpg',
  p34: '/images/soklin-pewangi-pakaian-soft-pink.jpg',
  p35: '/images/mama-lemon-cuci-buah-sayur.jpg',
  p50: '/images/hit-anti-nyamuk-elektrik-set.jpg',
  p51: '/images/molto-pewangi-pakaian.jpg',

  // ─── PERAWATAN DIRI (c5) ─────────────────────────────
  p7: '/images/pepsodent-pencegah-gigi-berlubang.jpg',
  p36: '/images/sabun-lifebuoy-total-10.jpg',
  p37: '/images/shampoo-clear-men-ice-cool.jpg',
  p38: '/images/deodorant-rexona-men.jpg',
  p39: '/images/vaseline-lotion-healthy-bright.jpg',
  p40: '/images/sunblock-nivea-sun-protect.jpg',
  p41: '/images/pembalut-charm-extra-dry.jpg',
  p42: '/images/masker-wajah-garnier-pure-charcoal.jpg',
  p52: '/images/sabun-mandi-cair-biore.jpg',
  p53: '/images/sikat-gigi-pepsodent-soft.jpg',
};

export function getProductImageUrl(productId: string): string {
  return PRODUCT_IMAGE_MAP[productId] ?? PLACEHOLDER_PRODUCT_IMAGE;
}
