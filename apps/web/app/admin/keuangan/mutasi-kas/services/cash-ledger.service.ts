import type { CreateManualLedgerEntryInput, LedgerFilters, LedgerPagination, SystemAccountSummary, SystemCashAccount, SystemLedgerEntry, SystemLedgerSummary } from "../types/cash-ledger.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getSystemCashAccounts() {
  return readResponse<{ data: SystemCashAccount[]; summary: SystemAccountSummary }>(
    await fetch(`${API}/admin/system/cash-ledger/accounts`, { credentials: "include", cache: "no-store" }),
  );
}

export async function getSystemLedgerEntries(filters: LedgerFilters, page: number) {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.accountId !== "ALL") params.set("account_id", filters.accountId);
  if (filters.direction !== "ALL") params.set("direction", filters.direction);
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.dateFrom) params.set("date_from", filters.dateFrom);
  if (filters.dateTo) params.set("date_to", filters.dateTo);
  return readResponse<{ data: SystemLedgerEntry[]; summary: SystemLedgerSummary; pagination: LedgerPagination }>(
    await fetch(`${API}/admin/system/cash-ledger/entries?${params}`, { credentials: "include", cache: "no-store" }),
  );
}

export async function getSystemLedgerEntry(id: string) {
  const result = await readResponse<{ data: SystemLedgerEntry }>(
    await fetch(`${API}/admin/system/cash-ledger/entries/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store" }),
  );
  return result.data;
}

export async function createSystemManualLedgerEntry(input: CreateManualLedgerEntryInput) {
  return readResponse<{ success: boolean; data: { id: string } }>(
    await fetch(`${API}/admin/system/cash-ledger/entries/manual`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}
