import React, { useEffect, useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import type { AuthModalTab } from '../context/auth-context';

interface AuthModalProps {
  initialTab: AuthModalTab;
  onCheckoutContinue: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ initialTab, onCheckoutContinue }) => {
  const { pendingCheckout, closeAuthModal, clearPendingCheckout, signIn, signUp } = useAuth();
  const { cartCount } = useCart();

  const [tab, setTab] = useState<AuthModalTab>(initialTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        closeAuthModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [closeAuthModal, submitting]);

  const switchTab = (nextTab: AuthModalTab) => {
    setTab(nextTab);
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (tab === 'signup' && trimmedName.length < 2) {
      setErrorMessage('Mohon isi nama lengkap minimal 2 karakter.');
      return;
    }
    if (!trimmedEmail) {
      setErrorMessage('Mohon isi alamat email Kakak.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password minimal harus terdiri dari 6 karakter.');
      return;
    }

    const shouldContinueCheckout = pendingCheckout && cartCount > 0;
    setSubmitting(true);

    try {
      if (tab === 'signin') {
        await signIn(trimmedEmail, password);
        if (shouldContinueCheckout) {
          clearPendingCheckout();
          onCheckoutContinue();
        }
      } else {
        const result = await signUp(trimmedName, trimmedEmail, password);
        if (result.requiresEmailConfirmation) {
          setTab('signin');
          setPassword('');
          setInfoMessage(
            'Akun berhasil dibuat! Silakan cek inbox/spam email Kakak untuk konfirmasi, lalu masuk di bawah ini. Keranjang belanja Kakak tetap tersimpan aman.'
          );
        } else if (shouldContinueCheckout) {
          clearPendingCheckout();
          onCheckoutContinue();
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses autentikasi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={submitting ? undefined : closeAuthModal}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-fade-in">
        {/* Top Accent Header */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-b border-slate-100">
          <div className="flex items-start justify-between">
            <div>
              <span className="font-bold text-xl text-primary tracking-tight">
                Mayo<span className="text-slate-800">Mart</span>
              </span>
              <h2 id="auth-modal-title" className="text-xl font-extrabold text-slate-900 mt-1">
                {tab === 'signin' ? 'Selamat Datang Kembali!' : 'Buat Akun MayoMart'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {tab === 'signin'
                  ? 'Masuk untuk checkout dan melihat riwayat pesanan Kakak.'
                  : 'Daftar gratis dalam hitungan detik untuk mulai bertransaksi.'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeAuthModal}
              disabled={submitting}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
          </div>

          {/* Pending Checkout Notice */}
          {pendingCheckout && (
            <div className="mt-4 flex items-start gap-2.5 bg-emerald-50 border border-emerald-200/80 text-emerald-900 rounded-xl px-3.5 py-2.5 text-xs">
              <ShoppingBag size={16} className="text-primary flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Lanjutkan Checkout:</strong> Masuk atau daftar akun terlebih dahulu.{' '}
                {cartCount > 0 ? (
                  <>
                    <strong>{cartCount} barang</strong> di keranjang Kakak tetap tersimpan otomatis!
                  </>
                ) : (
                  'Keranjang belanja Kakak tetap tersimpan aman.'
                )}
              </p>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mt-4">
            <button
              type="button"
              onClick={() => switchTab('signin')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                tab === 'signin'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchTab('signup')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                tab === 'signup'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Daftar Akun
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5 text-red-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 rounded-xl text-xs">
              <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5 text-emerald-600" />
              <span>{infoMessage}</span>
            </div>
          )}

          {tab === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="auth-fullname">
                Nama Lengkap
              </label>
              <div className="relative">
                <UserIcon
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="auth-fullname"
                  type="text"
                  autoComplete="name"
                  placeholder="Contoh: Budi Santoso"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={submitting}
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="auth-email">
              Alamat Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="auth-password">
              Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
                minLength={6}
                className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-primary/20 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                {tab === 'signin'
                  ? pendingCheckout
                    ? 'Masuk & Lanjut Checkout'
                    : 'Masuk Sekarang'
                  : pendingCheckout
                    ? 'Daftar & Lanjut Checkout'
                    : 'Daftar Akun'}
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-500 pt-1">
            {tab === 'signin' ? (
              <>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => switchTab('signup')}
                  className="text-primary font-bold hover:underline"
                >
                  Daftar di sini
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => switchTab('signin')}
                  className="text-primary font-bold hover:underline"
                >
                  Masuk di sini
                </button>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
