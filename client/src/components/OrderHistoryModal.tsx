import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  X,
  ClipboardList,
  Calendar,
  MapPin,
  RotateCcw,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { getProductImageUrl } from '../data/productImages';
import ProductImage from './ProductImage';
import type { AuthUser, Order, OrderItem, OrderStatus, Product } from '../types';

interface OrderHistoryModalProps {
  user: AuthUser;
  catalogProducts: Product[];
  onClose: () => void;
}

function formatOrderCode(id?: string): string {
  if (!id) return '#MM-ORDER';
  if (id.startsWith('MM-')) return `#${id}`;
  return `#MM-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function formatOrderDateTime(iso?: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)} WIB`;
}

function getStatusBadge(status?: OrderStatus): {
  label: string;
  className: string;
  icon: React.ReactNode;
} {
  switch (status) {
    case 'completed':
      return {
        label: 'Selesai',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <CheckCircle2 size={13} />,
      };
    case 'shipped':
      return {
        label: 'Dikirim',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: <Truck size={13} />,
      };
    case 'paid':
      return {
        label: 'Diproses',
        className: 'bg-teal-50 text-teal-700 border-teal-200',
        icon: <CheckCircle2 size={13} />,
      };
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        className: 'bg-red-50 text-red-700 border-red-200',
        icon: <XCircle size={13} />,
      };
    case 'pending':
    default:
      return {
        label: 'Menunggu / Diproses',
        className: 'bg-sky-50 text-sky-700 border-sky-200',
        icon: <Clock size={13} />,
      };
  }
}

function formatPaymentLabel(method?: string): string {
  if (!method) return '';
  const lower = method.toLowerCase();
  if (lower === 'qris') return 'QRIS';
  if (lower === 'transfer') return 'Transfer Bank';
  if (lower === 'cod') return 'COD (Bayar di Tempat)';
  return method.toUpperCase();
}

const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  user,
  catalogProducts,
  onClose,
}) => {
  const { reorderItems, openCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const productMap = useMemo(
    () => new Map(catalogProducts.map((p) => [p.id, p])),
    [catalogProducts]
  );

  useEffect(() => {
    let cancelled = false;

    api.orders
      .getByUser(user.id)
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Gagal memuat riwayat pesanan.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const data = await api.orders.getByUser(user.id);
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat pesanan.');
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [user.id]);

  const computeOrderSavings = useCallback(
    (order: Order): number => {
      if (order.totalSavings && order.totalSavings > 0) {
        return order.totalSavings;
      }
      const items = order.items ?? [];
      return items.reduce((sum, item) => {
        const refOriginal =
          item.originalPriceAtTime ?? productMap.get(item.productId)?.originalPrice;
        if (refOriginal && refOriginal > item.priceAtTime) {
          return sum + (refOriginal - item.priceAtTime) * item.quantity;
        }
        return sum;
      }, 0);
    },
    [productMap]
  );

  const handleReorder = (items: OrderItem[] | undefined) => {
    if (!items || items.length === 0) return;
    reorderItems(items, catalogProducts);
    onClose();
    openCart();
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-history-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-100 animate-fade-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ClipboardList size={20} />
            </div>
            <div>
              <h2 id="order-history-title" className="text-lg sm:text-xl font-extrabold text-slate-900">
                Riwayat Pesanan
              </h2>
              <p className="text-xs text-slate-500">
                Akun: <span className="font-semibold text-slate-700">{user.fullName}</span> ({user.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || refreshing}
              className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50"
              title="Muat ulang riwayat"
              aria-label="Muat ulang riwayat"
            >
              <RefreshCw size={18} className={refreshing ? 'animate-spin text-primary' : ''} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <Loader2 size={34} className="animate-spin text-primary" />
              <p className="text-sm font-medium">Memuat riwayat pesanan Kakak...</p>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-2xl p-6 text-center max-w-md mx-auto my-8 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Gagal Memuat Riwayat</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">{error}</p>
              <button
                type="button"
                onClick={handleRefresh}
                className="bg-primary hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <RefreshCw size={14} />
                Coba Lagi
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-20 h-20 rounded-full bg-white border border-slate-200/80 shadow-sm flex items-center justify-center mb-4 text-slate-300">
                <ShoppingBag size={36} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Belum ada riwayat pesanan</h3>
              <p className="text-sm text-slate-500 max-w-sm mb-6">
                Yuk mulai belanja kebutuhan harian dengan harga hemat dan subsidi silang di MayoMart!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-primary hover:bg-emerald-700 text-white font-bold text-sm px-6 py-2.5 rounded-full shadow-md shadow-primary/20 transition-all"
              >
                Mulai Belanja
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, idx) => {
                const badge = getStatusBadge(order.status);
                const savings = computeOrderSavings(order);
                const items = order.items ?? [];
                const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);
                const paymentLabel = formatPaymentLabel(order.paymentMethod);

                return (
                  <div
                    key={order.id ?? `order-${idx}`}
                    className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hover:border-slate-300 transition-colors"
                  >
                    {/* Order Top Bar */}
                    <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span
                          className="font-mono font-bold text-sm text-slate-900"
                          title={order.id}
                        >
                          {formatOrderCode(order.id)}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Calendar size={13} className="text-slate-400" />
                          {formatOrderDateTime(order.createdAt)}
                        </span>
                        {paymentLabel && (
                          <span className="text-[11px] font-semibold bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded-md">
                            {paymentLabel}
                          </span>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${badge.className}`}
                      >
                        {badge.icon}
                        {badge.label}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="p-5">
                      {items.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {items.map((item, itemIdx) => {
                            const catalogProduct = productMap.get(item.productId);
                            const refOriginal =
                              item.originalPriceAtTime ?? catalogProduct?.originalPrice;
                            const isDiscounted = Boolean(
                              refOriginal && refOriginal > item.priceAtTime
                            );
                            const imgUrl =
                              item.imageUrl ??
                              catalogProduct?.imageUrl ??
                              getProductImageUrl(item.productId);
                            const sizeText = item.weightOrSize ?? catalogProduct?.weightOrSize;

                            return (
                              <div
                                key={item.id ?? `${order.id}-${item.productId}-${itemIdx}`}
                                className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3"
                              >
                                <ProductImage
                                  product={{ name: item.productName, imageUrl: imgUrl }}
                                  className="w-12 h-12 rounded-lg border border-slate-100 bg-white object-contain p-1 flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-slate-800 truncate">
                                    {item.productName}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <span>
                                      {item.quantity} x Rp{' '}
                                      {item.priceAtTime.toLocaleString('id-ID')}
                                    </span>
                                    {isDiscounted && refOriginal && (
                                      <span className="line-through text-slate-400 text-[11px]">
                                        Rp {refOriginal.toLocaleString('id-ID')}
                                      </span>
                                    )}
                                    {sizeText && (
                                      <>
                                        <span className="text-slate-300">·</span>
                                        <span>{sizeText}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <p className="text-sm font-bold text-slate-800">
                                    Rp {(item.priceAtTime * item.quantity).toLocaleString('id-ID')}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">
                          Detail produk tidak tersedia untuk pesanan ini.
                        </p>
                      )}

                      {/* Address & Footer Summary */}
                      <div className="mt-4 pt-3.5 border-t border-dashed border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="space-y-1.5 text-xs text-slate-500">
                          <div className="flex items-start gap-1.5">
                            <MapPin size={13} className="text-slate-400 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-2">
                              <strong className="text-slate-700">{order.customerName}</strong> —{' '}
                              {order.customerAddress}
                            </span>
                          </div>
                          {savings > 0 && (
                            <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-1 rounded-lg font-semibold text-[11px]">
                              <Sparkles size={12} />
                              Hemat Subsidi Silang & Promo: Rp {savings.toLocaleString('id-ID')}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 pt-1 sm:pt-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-slate-500">
                              Total Dibayar{totalQty > 0 ? ` (${totalQty} barang)` : ''}
                            </p>
                            <p className="text-base sm:text-lg font-extrabold text-primary">
                              Rp {order.totalAmount.toLocaleString('id-ID')}
                            </p>
                          </div>

                          {items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleReorder(order.items)}
                              className="inline-flex items-center gap-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all flex-shrink-0"
                            >
                              <RotateCcw size={14} />
                              Pesan Lagi
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHistoryModal;
