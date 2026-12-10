import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { AuthUser } from '../types';
import { AuthContext, type AuthModalTab, type SignUpResult } from './auth-context';

const MOCK_USER_STORAGE_KEY = 'mayomart_mock_auth_user';
const MOCK_USERS_DB_KEY = 'mayomart_mock_auth_users_db';

interface StoredMockAccount {
  id: string;
  email: string;
  fullName: string;
  password: string;
}

function mapSupabaseUser(u: User): AuthUser {
  const metaName =
    typeof u.user_metadata?.full_name === 'string'
      ? u.user_metadata.full_name
      : typeof u.user_metadata?.name === 'string'
        ? u.user_metadata.name
        : '';
  const fallbackName = u.email ? u.email.split('@')[0] : 'Pelanggan';
  return {
    id: u.id,
    email: u.email ?? '',
    fullName: metaName.trim() || fallbackName,
  };
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau password salah. Silakan periksa kembali ya Kak.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum diverifikasi. Silakan cek inbox/spam email Kakak atau nonaktifkan "Confirm email" di Supabase Dashboard.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Kakak.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password minimal harus terdiri dari 6 karakter.';
  }
  if (lower.includes('unable to validate email') || lower.includes('invalid format')) {
    return 'Format alamat email tidak valid.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat lalu coba lagi.';
  }
  return message;
}

function loadMockUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(MOCK_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.id === 'string' && typeof parsed.email === 'string') {
      return {
        id: parsed.id,
        email: parsed.email,
        fullName: typeof parsed.fullName === 'string' && parsed.fullName ? parsed.fullName : parsed.email.split('@')[0],
      };
    }
    return null;
  } catch {
    return null;
  }
}

function loadMockAccounts(): StoredMockAccount[] {
  try {
    const raw = localStorage.getItem(MOCK_USERS_DB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredMockAccount[]) : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => (supabase ? null : loadMockUser()));
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(supabase));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('signin');
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      return;
    }

    let active = true;

    client.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ? mapSupabaseUser(data.session.user) : null);
      })
      .catch((err) => {
        console.warn('Gagal memeriksa sesi autentikasi:', err);
      })
      .finally(() => {
        if (active) {
          setAuthLoading(false);
        }
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openAuthModal = useCallback(
    (tab: AuthModalTab = 'signin', options?: { pendingCheckout?: boolean }) => {
      setAuthModalTab(tab);
      setPendingCheckout(Boolean(options?.pendingCheckout));
      setIsAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setPendingCheckout(false);
  }, []);

  const clearPendingCheckout = useCallback(() => {
    setPendingCheckout(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    const normalizedEmail = email.trim().toLowerCase();
    const client = supabase;

    if (!client) {
      const accounts = loadMockAccounts();
      const found = accounts.find((a) => a.email === normalizedEmail && a.password === password);
      if (!found) {
        throw new Error('Email atau password salah. Silakan daftar terlebih dahulu jika belum punya akun.');
      }
      const mockUser: AuthUser = { id: found.id, email: found.email, fullName: found.fullName };
      localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(mockUser));
      setUser(mockUser);
      setIsAuthModalOpen(false);
      return;
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      throw new Error(translateAuthError(error.message));
    }

    if (data.user) {
      setUser(mapSupabaseUser(data.user));
    }
    setIsAuthModalOpen(false);
  }, []);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string): Promise<SignUpResult> => {
      const trimmedName = fullName.trim();
      const normalizedEmail = email.trim().toLowerCase();
      const client = supabase;

      if (!client) {
        const accounts = loadMockAccounts();
        if (accounts.some((a) => a.email === normalizedEmail)) {
          throw new Error('Email ini sudah terdaftar. Silakan masuk menggunakan akun Kakak.');
        }
        const newAccount: StoredMockAccount = {
          id: `local-user-${Date.now()}`,
          email: normalizedEmail,
          fullName: trimmedName || normalizedEmail.split('@')[0],
          password,
        };
        localStorage.setItem(MOCK_USERS_DB_KEY, JSON.stringify([...accounts, newAccount]));
        const mockUser: AuthUser = {
          id: newAccount.id,
          email: newAccount.email,
          fullName: newAccount.fullName,
        };
        localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(mockUser));
        setUser(mockUser);
        setIsAuthModalOpen(false);
        return { requiresEmailConfirmation: false };
      }

      const { data, error } = await client.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        throw new Error(translateAuthError(error.message));
      }

      // Supabase returns empty identities array when email is already registered and confirmation is on
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('Email ini sudah terdaftar. Silakan masuk menggunakan akun Kakak.');
      }

      if (data.session && data.user) {
        setUser(mapSupabaseUser(data.user));
        setIsAuthModalOpen(false);
        return { requiresEmailConfirmation: false };
      }

      return { requiresEmailConfirmation: true };
    },
    []
  );

  const signOut = useCallback(async (): Promise<void> => {
    const client = supabase;
    if (!client) {
      localStorage.removeItem(MOCK_USER_STORAGE_KEY);
      setUser(null);
      setIsOrderHistoryOpen(false);
      setPendingCheckout(false);
      return;
    }

    const { error } = await client.auth.signOut();
    if (error) {
      console.warn('Peringatan saat keluar sesi:', error.message);
    }
    setUser(null);
    setIsOrderHistoryOpen(false);
    setPendingCheckout(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthModalOpen,
        authModalTab,
        pendingCheckout,
        isOrderHistoryOpen,
        openAuthModal,
        closeAuthModal,
        clearPendingCheckout,
        setIsOrderHistoryOpen,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
