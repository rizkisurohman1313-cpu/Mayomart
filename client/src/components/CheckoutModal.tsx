import React, { useState } from 'react';
import { X, MapPin, CreditCard, Truck, CheckCircle2, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';


const CheckoutModal: React.FC = () => {
  const { cartItems, cartTotal, clearCart, isCheckoutOpen, setIsCheckoutOpen } = useCart();
  const [step, setStep] = useState<'form' | 'qris' | 'success'>('form');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    shippingMethod: 'instant',
    paymentMethod: 'qris'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  if (!isCheckoutOpen) return null;

  const onClose = () => {
    setIsCheckoutOpen(false);
    setTimeout(() => {
      setStep('form');
      setOrderId(null);
    }, 500);
  };

  const shippingCost = formData.shippingMethod === 'instant' ? 25000 : 15000;
  const isFreeShipping = cartTotal >= 100000;
  const finalShipping = isFreeShipping ? 0 : shippingCost;
  const totalPayment = cartTotal + finalShipping;

  const submitOrder = async () => {
    setIsSubmitting(true);
    try {
      const id = await api.orders.create(
        {
          customerName: formData.name,
          customerPhone: formData.phone,
          customerAddress: formData.address,
          totalAmount: totalPayment
        },
        cartItems
      );
      setOrderId(id);
      setStep('success');
      clearCart();
    } catch (err: any) {
      alert(err.message || 'Gagal membuat pesanan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProcessPayment = () => {
    if (!formData.name || !formData.phone || !formData.address) {
      alert("Mohon lengkapi alamat pengiriman ya Kak!");
      return;
    }

    if (formData.paymentMethod === 'qris') {
      setStep('qris');
    } else {
      submitOrder();
    }
  };

  const handleFinish = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 9999 }}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={step === 'form' ? onClose : undefined}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col transition-all duration-300">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {step === 'form' ? 'Checkout Pesanan' : step === 'qris' ? 'Pembayaran QRIS' : 'Pesanan Berhasil'}
          </h2>
          {step === 'form' && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {step === 'form' ? (
            <div className="p-6 grid grid-cols-1 lg:grid-cols-5 gap-8">
              
              {/* Left Column: Form (span 3) */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Section 1: Alamat */}
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-gray-800">
                    <MapPin size={20} className="text-primary" />
                    <h3 className="font-bold text-lg">Alamat Pengiriman</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input 
                        type="text" 
                        placeholder="Nama Penerima" 
                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                      />
                      <input 
                        type="text" 
                        placeholder="Nomor HP" 
                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <textarea 
                      placeholder="Alamat Lengkap (Jl, RT/RW, Patokan)" 
                      rows={3}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                    />
                  </div>
                </div>

                {/* Section 2: Pengiriman */}
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-gray-800">
                    <Truck size={20} className="text-primary" />
                    <h3 className="font-bold text-lg">Pilih Pengiriman</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`border rounded-xl p-4 cursor-pointer transition-all ${formData.shippingMethod === 'instant' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-gray-200 hover:border-primary/50'}`}>
                      <div className="flex items-center gap-3 mb-1">
                        <input type="radio" name="shipping" value="instant" checked={formData.shippingMethod === 'instant'} onChange={() => setFormData({...formData, shippingMethod: 'instant'})} className="hidden" />
                        <span className="font-bold text-gray-900">Instant Courier</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">1-2 Jam Sampai</p>
                      <p className="text-sm font-semibold text-primary">Rp 25.000</p>
                    </label>
                    <label className={`border rounded-xl p-4 cursor-pointer transition-all ${formData.shippingMethod === 'sameday' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-gray-200 hover:border-primary/50'}`}>
                      <div className="flex items-center gap-3 mb-1">
                        <input type="radio" name="shipping" value="sameday" checked={formData.shippingMethod === 'sameday'} onChange={() => setFormData({...formData, shippingMethod: 'sameday'})} className="hidden" />
                        <span className="font-bold text-gray-900">Same Day</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">6-8 Jam Sampai</p>
                      <p className="text-sm font-semibold text-primary">Rp 15.000</p>
                    </label>
                  </div>
                </div>

                {/* Section 3: Pembayaran */}
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-gray-800">
                    <CreditCard size={20} className="text-primary" />
                    <h3 className="font-bold text-lg">Metode Pembayaran</h3>
                  </div>
                  <div className="space-y-3">
                    {['qris', 'transfer', 'cod'].map((method) => (
                      <label key={method} className={`flex items-center justify-between border rounded-xl p-4 cursor-pointer transition-all ${formData.paymentMethod === method ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50'}`}>
                        <div className="flex items-center gap-3">
                          <input type="radio" name="payment" value={method} checked={formData.paymentMethod === method} onChange={() => setFormData({...formData, paymentMethod: method})} className="text-primary w-4 h-4 focus:ring-primary" />
                          <span className="font-bold text-gray-800 uppercase">
                            {method === 'qris' ? 'QRIS (Gopay, OVO, Dana, ShopeePay)' : method === 'transfer' ? 'Transfer Bank (BCA, Mandiri, BNI)' : 'Bayar di Tempat (COD)'}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Ringkasan (span 2) */}
              <div className="lg:col-span-2">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm sticky top-0">
                  <h3 className="font-bold text-lg mb-4 text-gray-800">Ringkasan Belanja</h3>
                  
                  {/* Items preview */}
                  <div className="space-y-3 mb-6 max-h-[150px] overflow-y-auto pr-2">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="font-semibold text-gray-500">{item.quantity}x</span>
                          <span className="truncate text-gray-700">{item.name}</span>
                        </div>
                        <span className="font-semibold text-gray-900 ml-2 whitespace-nowrap">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-4 space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Total Harga ({cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} Barang)</span>
                      <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Total Ongkos Kirim</span>
                      <span className={isFreeShipping ? 'line-through text-gray-400' : ''}>
                        Rp {shippingCost.toLocaleString('id-ID')}
                      </span>
                    </div>
                    {isFreeShipping && (
                      <div className="flex justify-between text-green-600 font-semibold">
                        <span>Diskon Ongkir</span>
                        <span>- Rp {shippingCost.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 mt-4 pt-4">
                    <div className="flex justify-between items-end mb-6">
                      <span className="font-bold text-gray-800 text-lg">Total Bayar</span>
                      <span className="font-bold text-primary text-2xl">Rp {totalPayment.toLocaleString('id-ID')}</span>
                    </div>

                    <button 
                      onClick={handleProcessPayment}
                      disabled={isSubmitting}
                      className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Memproses...' : 'Bayar Sekarang'}
                      {!isSubmitting && <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          ) : step === 'qris' ? (
            /* QRIS Payment State */
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center h-auto min-h-[500px]">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Scan QRIS</h2>
              <p className="text-gray-500 mb-6">Silakan scan kode QR di bawah ini menggunakan aplikasi e-wallet atau m-banking Kakak.</p>
              
              <div className="bg-white p-4 rounded-2xl border-2 border-primary/20 shadow-lg mb-6 relative group overflow-hidden">
                <img 
                  src="/qris.jpg" 
                  alt="QRIS Code" 
                  className="w-[280px] h-auto object-contain rounded-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg'; // Fallback if image not found
                  }}
                />
                <div className="absolute inset-0 bg-primary/5 pointer-events-none rounded-xl" />
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 w-full max-w-sm mb-8">
                <p className="text-sm text-gray-500 mb-1">Total yang harus dibayar</p>
                <p className="font-bold text-primary text-2xl">Rp {totalPayment.toLocaleString('id-ID')}</p>
              </div>

              <button 
                onClick={submitOrder}
                disabled={isSubmitting}
                className="bg-primary hover:bg-red-700 text-white font-bold py-3.5 px-8 rounded-full shadow-md transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? 'Memproses...' : 'Saya Sudah Bayar'} {!isSubmitting && <CheckCircle2 size={20} />}
              </button>
            </div>
          ) : (
            /* Success State */
            <div className="flex flex-col items-center justify-center p-12 text-center h-[500px]">
              <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 animate-bounce">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Yay! Pesanan Berhasil 🎉</h2>
              <p className="text-gray-500 mb-8 max-w-md">
                Terima kasih Kak <strong>{formData.name}</strong>, pesanan sedang kami proses. 
                Tunggu ya, Mayo Mart akan segera mengantarkan belanjaanmu! 🛵
              </p>
              
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm w-full max-w-sm mb-8 text-left">
                <p className="text-sm text-gray-500 mb-1">Nomor Pesanan</p>
                <p className="font-bold text-lg text-gray-900 mb-4 font-mono">{orderId}</p>
                
                <p className="text-sm text-gray-500 mb-1">Total Pembayaran</p>
                <p className="font-bold text-primary text-xl">Rp {totalPayment.toLocaleString('id-ID')}</p>
              </div>

              <button 
                onClick={handleFinish}
                className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-full transition-colors"
              >
                Kembali Belanja
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
