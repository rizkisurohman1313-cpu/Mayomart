import { createContext } from 'react';
import type { AuthUser } from '../types';

export type AuthModalTab = 'signin' | 'signup';

export interface SignUpResult {
  requiresEmailConfirmation: boolean;
}

export interface AuthContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: AuthModalTab;
  pendingCheckout: boolean;
  isOrderHistoryOpen: boolean;
  openAuthModal: (tab?: AuthModalTab, options?: { pendingCheckout?: boolean }) => void;
  closeAuthModal: () => void;
  clearPendingCheckout: () => void;
  setIsOrderHistoryOpen: (isOpen: boolean) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
