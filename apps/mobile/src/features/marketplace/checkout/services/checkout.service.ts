//==========================================================================
//apps\mobile\src\features\marketplace\checkout\services\checkout.service.ts
//==========================================================================
import { apiRequest, type AuthUser } from '@/lib/api';
import type { BankAccount, CheckoutForm, CheckoutOrder, CheckoutStore, PaymentMethod, PaymentSession, SavedAddress, ShippingRate } from '../types/checkout.types';

async function list<T>(path: string, token: string): Promise<T[]> {
  const data = await apiRequest<T[] | { data?: T[] }>(path, token);
  return Array.isArray(data) ? data : data?.data ?? [];
}

export async function loadCheckoutResources(token: string) {
  const [cart, profileData, addresses, accountData, paymentMethods, bankAccounts] = await Promise.all([
    apiRequest<{ items?: any[] }>('/cart', token),
    apiRequest<any>('/user/profile', token).catch(() => null),
    list<SavedAddress>('/user/addresses', token).catch(() => []),
    apiRequest<{ user?: AuthUser }>('/auth/user/me', token).catch(() => null),
    list<PaymentMethod>('/company/accounting/public/payment-methods', token).catch(() => []),
    list<BankAccount>('/company/accounting/public/cash-accounts', token).catch(() => []),
  ]);
  return { cart, profile: profileData?.profile ?? profileData ?? {}, addresses, account: accountData?.user ?? {}, paymentMethods, bankAccounts };
}

export async function fetchShippingRates(token: string, store: CheckoutStore, postalCode: string) {
  const data = await apiRequest<{ rates?: ShippingRate[]; services?: ShippingRate[]; configured?: boolean; manual_quote_required?: boolean; message?: string }>('/cart/shipping/rates', token, {
    method: 'POST', body: JSON.stringify({ postal_code: postalCode, cart_id: store.cart_id, item_ids: store.items.flatMap((item) => item.ids) }),
  });
  return { ...data, services: data.services?.length ? data.services : data.rates ?? [] };
}

export async function fetchMarketplaceFeeEstimates(token: string, stores: CheckoutStore[]) {
  const data = await apiRequest<{ estimates?: Array<{ cart_id: string; fee_amount: number; enabled: boolean; fee_payer?: string }> }>('/cart/fee/estimate-batch', token, {
    method: 'POST', body: JSON.stringify({ stores: stores.map((store) => ({ cart_id: store.cart_id, item_ids: store.items.flatMap((item) => item.ids) })) }),
  });
  return Object.fromEntries((data.estimates ?? []).map((item) => [item.cart_id, item]));
}

export function submitCheckoutOrders(token: string, stores: CheckoutStore[], form: CheckoutForm, postalCode: string, shipping: Record<string, ShippingRate | null>) {
  return apiRequest<{ orders: CheckoutOrder[]; failures: Array<{ cart_id: string; message: string }> }>('/cart/checkout/batch', token, {
    method: 'POST', body: JSON.stringify({ orders: stores.map((store) => {
      const rate = shipping[store.cart_id];
      return { ...form, cart_id: store.cart_id, item_ids: store.items.flatMap((item) => item.ids), destination_postal_code: postalCode, shipping: rate ? { courier_code: rate.courier_code, courier_name: rate.courier_name, service_code: rate.courier_service_code, service_name: rate.courier_service_name } : undefined };
    }) }),
  });
}

export function createPaymentSession(token: string, orderIds: string[], paymentMethodId: string, cashAccountId: string | null) {
  return apiRequest<PaymentSession>('/cart/payment-sessions', token, { method: 'POST', body: JSON.stringify({ order_ids: orderIds, payment_method_id: paymentMethodId, cash_account_id: cashAccountId }) });
}
export const fetchPaymentSession = (token: string, id: string) => apiRequest<PaymentSession>(`/cart/payment-sessions/${encodeURIComponent(id)}`, token);
export const simulatePaidPayment = (token: string, id: string) => apiRequest(`/cart/payment-sessions/${encodeURIComponent(id)}/simulate-paid`, token, { method: 'POST' });
