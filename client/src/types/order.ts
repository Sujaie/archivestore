export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';
export type PaymentStatus = 'pending' | 'verified' | 'failed' | 'cancelled';

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number | null;
  sku: string;
  slug: string;
  title: string;
  imageUrl: string;
  channelId: string;
  channelSlug: string;
  variant: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  currency: string;
  subtotalPaise: number;
  shippingPaise: number;
  totalPaise: number;
  shippingAddress: ShippingAddress;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface CheckoutInitResponse {
  order: {
    id: number;
    orderNumber: string;
    totalPaise: number;
    currency: string;
    status: OrderStatus;
  };
  razorpay: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
  };
}
