//==================================================================
//apps\web\app\profile\payments\services\payment-accounts.service.ts=
//=================================================================
import type { PaymentAccount, PaymentAccountForm } from "../types/payment-account.types";

const API = "/api/user/payment-accounts";

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || "Permintaan rekening pembayaran gagal.");
  }
  return payload as T;
}

export async function getPaymentAccounts(): Promise<PaymentAccount[]> {
  const response = await fetch(API, { credentials: "include", cache: "no-store" });
  const payload = await readResponse<unknown>(response);
  if (Array.isArray(payload)) return payload as PaymentAccount[];
  if (payload && typeof payload === "object") {
    const data = payload as { data?: unknown; items?: unknown };
    if (Array.isArray(data.data)) return data.data as PaymentAccount[];
    if (Array.isArray(data.items)) return data.items as PaymentAccount[];
  }
  return [];
}

export async function savePaymentAccount(id: string | null, form: PaymentAccountForm) {
  const response = await fetch(id ? `${API}/${encodeURIComponent(id)}` : API, {
    method: id ? "PUT" : "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payment_type: "bank", ...form }),
  });
  await readResponse<unknown>(response);
}

export async function setPaymentAccountActive(account: PaymentAccount) {
  const response = await fetch(`${API}/${encodeURIComponent(account.id)}/${account.is_active ? "deactivate" : "activate"}`, {
    method: "PATCH",
    credentials: "include",
  });
  await readResponse<unknown>(response);
}

export async function deletePaymentAccount(id: string) {
  const response = await fetch(`${API}/${encodeURIComponent(id)}/permanent`, {
    method: "DELETE",
    credentials: "include",
  });
  await readResponse<unknown>(response);
}
