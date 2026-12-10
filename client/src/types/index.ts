export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  weightOrSize: string;
  imageUrl: string;
  stock: number;
  description: string;
  tier?: 'essential' | 'premium';
  originalPrice?: number;
  aiAdjustedPrice?: number;
  isSubsidized?: boolean;
  sku?: string;
  brand?: string;
  discountPrice?: number;
  isPromo?: boolean;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatBundleSummary {
  title: string;
  budget?: number;
  totalPrice: number;
  totalSavings: number;
  remainingBudget?: number;
}

export type ChatActionType = 'open-cart' | 'open-auth' | 'open-history';

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: Date;
  recommendedProducts?: Product[];
  bundleSummary?: ChatBundleSummary;
  suggestedPrompts?: string[];
  actionType?: ChatActionType;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItem {
  id?: string;
  orderId?: string;
  productId: string;
  productName: string;
  quantity: number;
  priceAtTime: number;
  originalPriceAtTime?: number;
  weightOrSize?: string;
  imageUrl?: string;
}

export interface Order {
  id?: string;
  userId?: string;
  userEmail?: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  totalSavings?: number;
  shippingCost?: number;
  paymentMethod?: string;
  shippingMethod?: string;
  status?: OrderStatus;
  createdAt?: string;
  items?: OrderItem[];
}
