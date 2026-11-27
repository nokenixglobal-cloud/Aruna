//============================================================
// apps\web\shared\marketplace\checkout\services\checkoutService.ts
//============================================================

import type { CheckoutFeeEstimate, CheckoutFormValues, CheckoutOrder, CheckoutPaymentChoice, CheckoutPaymentSession, CheckoutStore, SavedAddress, ShippingRate, StoreShipping, SystemCheckoutBankAccount, SystemCheckoutPaymentMethod } from "../types/checkout.types";
import { CHECKOUT_API, readJsonResponse } from "../utils/checkout.utils";

export function authHeaders(): Record<string, string> {
  // Login user saat ini menyimpan token di `user_token`; `access_token`
  // tetap dipakai sebagai fallback untuk sesi lama.
  const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestJson<T>(url: string, init: RequestInit = {}, fallback: T): Promise<T> {
  const headers = new Headers(init.headers);
  for (const [key, value] of Object.entries(authHeaders())) {
    if (!headers.has(key)) headers.set(key, value);
  }
  const response = await fetch(`${CHECKOUT_API}${url}`, {
    credentials: "include",
    ...init,
    headers,
  });
  const data = await readJsonResponse<any>(response, null);
  if (!response.ok) {
    const error = new Error(data?.message || "Permintaan checkout gagal.") as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return (data ?? fallback) as T;
}

export async function loadCheckoutResources() {
  const headers = authHeaders();
  const [cartResponse, profileResponse, addressesResponse, accountResponse, methodsResponse, banksResponse] = await Promise.all([
    fetch(`${CHECKOUT_API}/cart`, { credentials: "include", headers, cache: "no-store" }),
    fetch(`${CHECKOUT_API}/user/profile`, { credentials: "include", headers, cache: "no-store" }),
    fetch(`${CHECKOUT_API}/user/addresses`, { credentials: "include", headers, cache: "no-store" }),
    fetch(`${CHECKOUT_API}/auth/user/me`, { credentials: "include", headers, cache: "no-store" }),
    fetch(`${CHECKOUT_API}/company/accounting/public/payment-methods`, { credentials: "include", headers, cache: "no-store" }),
    fetch(`${CHECKOUT_API}/company/accounting/public/cash-accounts`, { credentials: "include", headers, cache: "no-store" }),
  ]);
  const authFailed = [cartResponse, profileResponse, addressesResponse, accountResponse]
    .some((response) => response.status === 401 || response.status === 403);
  if (authFailed) return { authFailed: true as const };
  if (!cartResponse.ok) throw new Error("Keranjang gagal dimuat.");

  const [cart, profileData, addressData, accountData] = await Promise.all([
    readJsonResponse<{ items?: any[] } | null>(cartResponse, null),
    profileResponse.ok ? readJsonResponse<any>(profileResponse, null) : Promise.resolve(null),
    addressesResponse.ok ? readJsonResponse<any>(addressesResponse, []) : Promise.resolve([]),
    accountResponse.ok ? readJsonResponse<any>(accountResponse, null) : Promise.resolve(null),
  ]);
  if (!cart) throw new Error("Server keranjang mengirim respons kosong. Muat ulang halaman lalu coba lagi.");
  const addresses: SavedAddress[] = Array.isArray(addressData) ? addressData : addressData?.data ?? [];
  const methodsData = methodsResponse.ok ? await readJsonResponse<any>(methodsResponse, []) : [];
  const banksData = banksResponse.ok ? await readJsonResponse<any>(banksResponse, []) : [];
  return {
    authFailed: false as const,
    cart,
    profile: profileData?.profile ?? profileData ?? {},
    addresses,
    account: accountData?.user ?? {},
    paymentMethods: (Array.isArray(methodsData) ? methodsData : methodsData?.data ?? []) as SystemCheckoutPaymentMethod[],
    bankAccounts: (Array.isArray(banksData) ? banksData : banksData?.data ?? []) as SystemCheckoutBankAccount[],
  };
}

export async function updateCartLine(ids: string[], qty: number) {
  if (qty < 1) {
    const responses = await Promise.all(ids.map((id) => fetch(`${CHECKOUT_API}/cart/item/${id}`, {
      method: "DELETE", credentials: "include", headers: authHeaders(),
    })));
    if (responses.some((response) => !response.ok)) throw new Error("Item gagal dihapus dari keranjang.");
  } else {
    const response = await fetch(`${CHECKOUT_API}/cart/item/${ids[0]}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ qty }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data?.message || "Jumlah produk gagal diperbarui.");
    }
    const duplicates = await Promise.all(ids.slice(1).map((id) => fetch(`${CHECKOUT_API}/cart/item/${id}`, {
      method: "DELETE", credentials: "include", headers: authHeaders(),
    })));
    if (duplicates.some((response) => !response.ok)) throw new Error("Item ganda belum berhasil dirapikan.");
  }

  const response = await fetch(`${CHECKOUT_API}/cart`, { credentials: "include", headers: authHeaders(), cache: "no-store" });
  if (!response.ok) throw new Error("Keranjang gagal diperbarui.");
  return readJsonResponse<{ items?: any[] } | null>(response, null);
}

export async function fetchShippingRates(store: CheckoutStore, postalCode: string): Promise<StoreShipping> {
  const data = await requestJson<any>("/cart/shipping/rates", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postal_code: postalCode, cart_id: store.cart_id, item_ids: store.items.flatMap((item) => item.ids) }),
  }, {});
  return {
    rates: Array.isArray(data?.rates) ? data.rates : [],
    services: Array.isArray(data?.services)
      ? data.services
      : (Array.isArray(data?.rates) ? data.rates.map((rate: ShippingRate) => ({ ...rate, available: true })) : []),
    selectedRate: null,
    loading: false,
    configured: Boolean(data?.configured),
    manualQuote: Boolean(data?.manual_quote_required),
    message: data?.message || "Pilih layanan pengiriman untuk toko ini.",
  };
}

export async function fetchMarketplaceFeeEstimates(stores: CheckoutStore[]): Promise<Record<string, CheckoutFeeEstimate>> {
  const data = await requestJson<{ estimates?: Array<CheckoutFeeEstimate & { cart_id: string }> }>("/cart/fee/estimate-batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stores: stores.map((store) => ({ cart_id: store.cart_id, item_ids: store.items.flatMap((item) => item.ids) })) }),
  }, { estimates: [] });
  return Object.fromEntries((data.estimates ?? []).map(({ cart_id, ...estimate }) => [cart_id, estimate]));
}

export async function submitStoreOrders(stores: CheckoutStore[], form: CheckoutFormValues, postalCode: string, shippingByStore: Record<string, StoreShipping>) {
  return requestJson<{ orders: CheckoutOrder[]; failures: Array<{ cart_id: string; message: string }> }>("/cart/checkout/batch", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orders: stores.map((store) => {
        const rate = shippingByStore[store.cart_id]?.selectedRate ?? null;
        return {
          ...form,
          cart_id: store.cart_id,
          item_ids: store.items.flatMap((item) => item.ids),
          destination_postal_code: postalCode,
          shipping: rate ? {
            courier_code: rate.courier_code,
            courier_name: rate.courier_name,
            service_code: rate.courier_service_code,
            service_name: rate.courier_service_name,
          } : undefined,
        };
      }),
    }),
  }, { orders: [], failures: [] });
}

export async function createMarketplacePaymentSession(orderIds: string[], choice: CheckoutPaymentChoice) {
  return requestJson<CheckoutPaymentSession>("/cart/payment-sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ order_ids: orderIds, ...choice }),
  }, {} as CheckoutPaymentSession);
}

export async function fetchMarketplacePaymentSession(sessionId: string) {
  return requestJson<CheckoutPaymentSession>(`/cart/payment-sessions/${sessionId}`, {}, {} as CheckoutPaymentSession);
}

export async function simulateMarketplacePayment(sessionId: string) {
  return requestJson<{ id: string; status: "PAID" }>(`/cart/payment-sessions/${sessionId}/simulate-paid`, {
    method: "POST",
  }, { id: sessionId, status: "PAID" });
}

