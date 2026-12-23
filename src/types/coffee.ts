export type PageRoute = 'reviews' | 'coffee' | 'beans' | 'orders' | 'staff';

export type FulfillmentType = 'pickup' | 'delivery';

export type OrderStatus =
  | 'awaiting_payment'
  | 'awaiting_confirmation'
  | 'pending_staff'
  | 'preparing'
  | 'ready'
  | 'shipping'
  | 'completed';

export type ProductCategory = 'coffee' | 'bean';

export interface ProductItem {
  id: string;
  category: ProductCategory;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  imageUrl?: string;
  origin?: string;
  roastLevel?: string;
  weight?: string;
  servingOptions?: string[];
  accentTone?: string;
  inStock: boolean;
}

export interface CartItem {
  cartKey: string;
  product: ProductItem;
  quantity: number;
  option: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  deliveryPhone?: string;
  items: Array<{
    productId: string;
    name: string;
    category: ProductCategory;
    option: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentConfirmedAt?: string;
  orderConfirmedAt?: string;
  acceptedAt?: string;
  readyAt?: string;
  receivedAt?: string;
  surveyScore?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface SatisfactionSurvey {
  id: string;
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  score: number;
  comment: string;
  fulfillmentType: FulfillmentType;
  createdAt: string;
}

export interface AtmosphereReview {
  id: string;
  authorName: string;
  authorRole: string;
  visitContext: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ToastAlert {
  id: string;
  title: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  orderNumber?: string;
}
