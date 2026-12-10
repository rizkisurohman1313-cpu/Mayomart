import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CartItem, OrderItem, Product } from '../types';
import { getProductImageUrl } from '../data/productImages';

const CART_STORAGE_KEY = 'mayomart_cart_v1';

function loadPersistedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).id === 'string' &&
        typeof (item as CartItem).name === 'string' &&
        typeof (item as CartItem).price === 'number' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

interface CartContextType {
  cartItems: CartItem[];
  isCartOpen: boolean;
  addToCart: (product: Product) => void;
  reorderItems: (items: OrderItem[], catalogProducts: Product[]) => number;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  openCart: () => void;
  toggleCart: () => void;
  closeCart: () => void;
  cartTotal: number;
  cartSavings: number;
  cartCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (id: string) => void;
  clearCart: () => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (isOpen: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadPersistedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const addToCart = useCallback((product: Product) => {
    if (product.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, price: product.price, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const reorderItems = useCallback((items: OrderItem[], catalogProducts: Product[]): number => {
    const productMap = new Map(catalogProducts.map((p) => [p.id, p]));
    let addedCount = 0;

    setCartItems((prev) => {
      const next = [...prev];

      for (const orderItem of items) {
        const catalogMatch = productMap.get(orderItem.productId);
        if (catalogMatch && catalogMatch.stock <= 0) {
          continue;
        }

        const baseProduct: Product = catalogMatch ?? {
          id: orderItem.productId,
          name: orderItem.productName,
          categoryId: 'c3',
          price: orderItem.priceAtTime,
          originalPrice: orderItem.originalPriceAtTime,
          isSubsidized: Boolean(
            orderItem.originalPriceAtTime && orderItem.originalPriceAtTime > orderItem.priceAtTime
          ),
          weightOrSize: orderItem.weightOrSize ?? '1 pcs',
          imageUrl: orderItem.imageUrl ?? getProductImageUrl(orderItem.productId),
          stock: 99,
          description: '',
        };

        const existingIndex = next.findIndex((i) => i.id === baseProduct.id);
        if (existingIndex >= 0) {
          const current = next[existingIndex];
          const newQty = Math.min(current.quantity + orderItem.quantity, baseProduct.stock);
          if (newQty > current.quantity) {
            addedCount += newQty - current.quantity;
            next[existingIndex] = {
              ...current,
              price: baseProduct.price,
              stock: baseProduct.stock,
              quantity: newQty,
            };
          }
        } else {
          const initialQty = Math.min(orderItem.quantity, baseProduct.stock);
          if (initialQty > 0) {
            addedCount += initialQty;
            next.push({ ...baseProduct, quantity: initialQty });
          }
        }
      }

      return next;
    });

    return addedCount;
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(quantity, item.stock) }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const clearCart = useCallback(() => setCartItems([]), []);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const cartSavings = cartItems.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.quantity;
    }
    return sum;
  }, 0);

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        addToCart,
        reorderItems,
        removeFromCart,
        updateQuantity,
        openCart,
        toggleCart,
        closeCart,
        cartTotal,
        cartSavings,
        cartCount,
        searchQuery,
        setSearchQuery,
        selectedCategoryId,
        setSelectedCategoryId,
        clearCart,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedProduct,
        setSelectedProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
