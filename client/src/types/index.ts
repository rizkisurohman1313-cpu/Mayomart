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
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: Date;
}

export interface Order {
  id?: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  status?: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt?: string;
}

export interface OrderItem {
  id?: string;
  orderId?: string;
  productId: string;
  productName: string;
  quantity: number;
  priceAtTime: number;
}
