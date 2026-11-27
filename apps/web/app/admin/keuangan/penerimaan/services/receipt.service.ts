import type { ReceiptFilters, ReceiptPagination, ReceiptSummary, SystemReceipt } from "../types/receipt.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getSystemReceipts(filters: ReceiptFilters, page: number) {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.sourceType !== "ALL") params.set("source_type", filters.sourceType);
  if (filters.dateFrom) params.set("date_from", filters.dateFrom);
  if (filters.dateTo) params.set("date_to", filters.dateTo);
  return readResponse<{ data: SystemReceipt[]; summary: ReceiptSummary; pagination: ReceiptPagination }>(
    await fetch(`${API}/admin/system/receipts?${params}`, { credentials: "include", cache: "no-store" }),
  );
}


