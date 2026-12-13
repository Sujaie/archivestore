import axios from 'axios';
import type {
  ChannelStat,
  Product,
  ProductDetailResponse,
  ProductsQueryParams,
  ProductsResponse,
} from '../types/product';
import type { CheckoutInitResponse, Order, ShippingAddress } from '../types/order';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface HealthResponse {
  status: string;
  service: string;
  database?: string;
  dbConnected?: boolean;
  timestamp: string;
}

export async function fetchApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health', { signal });
  return data;
}

export async function fetchProducts(
  params: ProductsQueryParams = {},
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const cleanParams: Record<string, string | number> = {};

  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.channel && params.channel !== 'all' && params.channel !== 'ALL') {
    cleanParams.channel = params.channel;
  }
  if (params.minPrice !== undefined && params.minPrice !== '') {
    cleanParams.minPrice = params.minPrice;
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    cleanParams.maxPrice = params.maxPrice;
  }
  if (params.tag?.trim()) cleanParams.tag = params.tag.trim();
  if (params.focus?.trim()) cleanParams.focus = params.focus.trim();
  if (params.inStock !== undefined) {
    cleanParams.inStock = String(params.inStock);
  }
  if (params.sort) cleanParams.sort = params.sort;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;

  const { data } = await api.get<ProductsResponse>('/products', {
    params: cleanParams,
    signal,
  });
  return data;
}

export async function fetchProductBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<ProductDetailResponse> {
  const { data } = await api.get<ProductDetailResponse>(`/products/${encodeURIComponent(slug)}`, {
    signal,
  });
  return data;
}

export async function fetchChannelStats(signal?: AbortSignal): Promise<ChannelStat[]> {
  const { data } = await api.get<{ channels: ChannelStat[] }>('/products/channels', { signal });
  return data.channels;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface ServerCartItem {
  id: number;
  lineKey: string;
  productId: number;
  sku: string;
  slug: string;
  title: string;
  imageUrl: string;
  channelId: string;
  channelSlug: string;
  variant: string;
  quantity: number;
  pricePaise: number;
  lineTotalPaise: number;
  maxStock: number;
}

export interface ServerCartResponse {
  items: ServerCartItem[];
  totalItems: number;
  subtotalPaise: number;
  clamped?: boolean;
  mergedCount?: number;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const { data } = await api.post<{ user: AuthUser }>('/auth/register', payload);
  return data.user;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const { data } = await api.post<{ user: AuthUser }>('/auth/login', payload);
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await api.post('/auth/logout');
}

export async function fetchCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me', { signal });
  return data.user;
}

export async function fetchServerCart(signal?: AbortSignal): Promise<ServerCartResponse> {
  const { data } = await api.get<ServerCartResponse>('/cart', { signal });
  return data;
}

export async function addServerCartItem(payload: {
  productId: number;
  variant?: string;
  quantity?: number;
}): Promise<ServerCartResponse> {
  const { data } = await api.post<ServerCartResponse>('/cart/items', payload);
  return data;
}

export async function mergeGuestCart(
  items: Array<{ productId: number; variant: string; quantity: number }>,
): Promise<ServerCartResponse> {
  const { data } = await api.post<ServerCartResponse>('/cart/merge', { items });
  return data;
}

export async function updateServerCartItem(
  id: number,
  quantity: number,
): Promise<ServerCartResponse> {
  const { data } = await api.patch<ServerCartResponse>(`/cart/items/${id}`, { quantity });
  return data;
}

export async function removeServerCartItem(id: number): Promise<ServerCartResponse> {
  const { data } = await api.delete<ServerCartResponse>(`/cart/items/${id}`);
  return data;
}

export async function clearServerCart(): Promise<ServerCartResponse> {
  const { data } = await api.delete<ServerCartResponse>('/cart');
  return data;
}

export async function initiateCheckout(
  shippingAddress: ShippingAddress,
): Promise<CheckoutInitResponse> {
  const { data } = await api.post<CheckoutInitResponse>('/orders/checkout', {
    shippingAddress,
  });
  return data;
}

export async function verifyOrderPayment(payload: {
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<Order> {
  const { data } = await api.post<{ order: Order }>('/orders/verify', payload);
  return data.order;
}

export async function markOrderFailed(
  orderId: number,
  payload: { status?: 'cancelled' | 'failed'; reason?: string },
): Promise<void> {
  await api.post(`/orders/${orderId}/fail`, payload);
}

export async function fetchMyOrders(signal?: AbortSignal): Promise<Order[]> {
  const { data } = await api.get<{ orders: Order[] }>('/orders/my', { signal });
  return data.orders;
}

export async function fetchOrderByNumber(
  orderNumber: string,
  signal?: AbortSignal,
): Promise<Order> {
  const { data } = await api.get<{ order: Order }>(
    `/orders/${encodeURIComponent(orderNumber)}`,
    { signal },
  );
  return data.order;
}

export async function fetchSavedItems(signal?: AbortSignal): Promise<Product[]> {
  const { data } = await api.get<{ items: Product[] }>('/saved', { signal });
  return data.items;
}

export async function saveProductOnServer(productId: number): Promise<Product[]> {
  const { data } = await api.post<{ items: Product[] }>(`/saved/${productId}`);
  return data.items;
}

export async function removeSavedOnServer(productId: number): Promise<Product[]> {
  const { data } = await api.delete<{ items: Product[] }>(`/saved/${productId}`);
  return data.items;
}

export async function mergeSavedOnServer(productIds: number[]): Promise<Product[]> {
  const { data } = await api.post<{ items: Product[] }>('/saved/merge', { productIds });
  return data.items;
}
