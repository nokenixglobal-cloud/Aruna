import type { PageInfo, SellerAllocation, SellerPaymentFilters, SellerPaymentRow, SellerPaymentsSummary, SettlementRow, SellerType, SystemPayoutAccount } from "../types/seller-payments.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
async function read<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}
export async function getPendingSellerPayments(filters: SellerPaymentFilters, page: number) {
  const query = new URLSearchParams({ page: String(page) });
  if (filters.search.trim()) query.set("search", filters.search.trim());
  return read<{ data: SellerPaymentRow[]; summary: SellerPaymentsSummary; pagination: PageInfo }>(
    await fetch(`${API}/admin/system/seller-payments?${query}`, { credentials: "include", cache: "no-store" }),
  );
}
export async function getSellerPaymentHistory(filters: SellerPaymentFilters, page: number) {
  const query = new URLSearchParams({ page: String(page) });
  if (filters.search.trim()) query.set("search", filters.search.trim());
  return read<{ data: SettlementRow[]; pagination: PageInfo; summary: { settlement_count: number; settled_total: number } }>(
    await fetch(`${API}/admin/system/seller-payments/history?${query}`, { credentials: "include", cache: "no-store" }),
  );
}
export async function getSellerPaymentDetail(type: SellerType, id: string, periodStart: string) {
  return read<{ seller: SellerPaymentRow; data: SellerAllocation[]; accounts: SystemPayoutAccount[] }>(
    await fetch(`${API}/admin/system/seller-payments/${type}/${encodeURIComponent(id)}/allocations?period_start=${encodeURIComponent(periodStart)}`, { credentials: "include", cache: "no-store" }),
  );
}
export async function createSellerPayment(input: { seller_type: SellerType; seller_id: string; period_start: string; cash_account_id: string }) {
  return read<{ success: boolean; data: { id: string; settlement_no: string; amount: number; seller_name: string } }>(
    await fetch(`${API}/admin/system/seller-payments/settlements`, { method: "POST", credentials: "include", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }),
  );
}
