//========================================================================
//apps\web\app\profile\(akun-saya)\orders\services\order-payment.service.ts
//========================================================================
import type { MarketplacePaymentChoice, MarketplacePaymentMethod, MarketplaceBankAccount } from "@/shared/marketplace/payment";
import type { OrderPaymentSession } from "../types/order-payment.types";

export const ORDERS_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function authHeaders(token?: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readJson(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || `Permintaan gagal (${response.status}).`);
  return payload;
}

export async function loadOrderPaymentOptions() {
  const [methodsResponse, accountsResponse] = await Promise.all([
    fetch(`${ORDERS_API}/company/accounting/public/payment-methods`, { credentials: "include", cache: "no-store" }),
    fetch(`${ORDERS_API}/company/accounting/public/cash-accounts`, { credentials: "include", cache: "no-store" }),
  ]);
  const [methodsPayload, accountsPayload] = await Promise.all([
    methodsResponse.json().catch(() => null),
    accountsResponse.json().catch(() => null),
  ]);
  if (!methodsResponse.ok) throw new Error(methodsPayload?.message || "Metode pembayaran gagal dimuat.");
  if (!accountsResponse.ok) throw new Error(accountsPayload?.message || "Daftar rekening pembayaran gagal dimuat.");
  return {
    methods: (Array.isArray(methodsPayload) ? methodsPayload : methodsPayload?.data ?? []) as MarketplacePaymentMethod[],
    accounts: (Array.isArray(accountsPayload) ? accountsPayload : accountsPayload?.data ?? []) as MarketplaceBankAccount[],
  };
}

export async function getOrderPaymentSession(orderId: string, token?: string | null) {
  const response = await fetch(`${ORDERS_API}/cart/orders/${encodeURIComponent(orderId)}/payment-session`, {
    credentials: "include", cache: "no-store", headers: authHeaders(token),
  });
  return await readJson(response) as OrderPaymentSession | null;
}

export async function createOrderPaymentSession(orderId: string, choice: MarketplacePaymentChoice, token?: string | null) {
  const response = await fetch(`${ORDERS_API}/cart/payment-sessions`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ order_ids: [orderId], ...choice }),
  });
  return await readJson(response) as OrderPaymentSession;
}
