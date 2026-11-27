//==================================================================
//apps\mobile\src\features\marketplace\cart\services\cart.service.ts
//==================================================================
import { apiRequest } from '@/lib/api';
import type { AddToCartPayload, CartResponse, CustomerOrder } from '../types/cart.types';

export const fetchCart = (token: string) => apiRequest<CartResponse>('/cart', token);
export async function fetchCustomerOrders(token: string) {
  const data = await apiRequest<CustomerOrder[] | { data?: CustomerOrder[] }>('/cart/orders', token);
  return Array.isArray(data) ? data : data?.data ?? [];
}
export async function fetchPendingCartCount(token: string) {
  const data = await apiRequest<{ count?: number }>('/cart/pending-count', token);
  return Number(data?.count ?? 0);
}
export const addCartItem = (token: string, payload: AddToCartPayload) => apiRequest('/cart/add', token, { method: 'POST', body: JSON.stringify(payload) });
export const updateCartItem = (token: string, id: string, qty: number) => apiRequest(`/cart/item/${encodeURIComponent(id)}`, token, { method: 'PUT', body: JSON.stringify({ qty }) });
export const removeCartItem = (token: string, id: string) => apiRequest(`/cart/item/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
