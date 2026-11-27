//====================================================================
//apps\web\app\admin\keuangan\pajak-ppn\services\tax-ledger.service.ts
//====================================================================
import type { TaxLedgerFilter, TaxObligation, TaxLedgerSummary, TaxPaymentForm, OnboardingInvoiceSnapshot } from "../types/tax-ledger.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getTaxLedger(filter: TaxLedgerFilter): Promise<{ data: TaxObligation[]; summary: TaxLedgerSummary }> {
  const params = new URLSearchParams();
  if (filter.period) params.set("period", filter.period);
  if (filter.status !== "ALL") params.set("status", filter.status);
  if (filter.search.trim()) params.set("search", filter.search.trim());
  const result = await readResponse<{ data?: TaxObligation[]; summary?: TaxLedgerSummary }>(await fetch(`${API}/admin/system/tax-obligations?${params}`, { credentials: "include", cache: "no-store" }));
  return {
    data: Array.isArray(result.data) ? result.data : [],
    summary: result.summary ?? { obligation_count: 0, total_tax: 0, total_paid: 0, outstanding: 0, settled_count: 0, open_count: 0 },
  };
}

export async function getTaxObligation(id: string): Promise<TaxObligation> {
  const result = await readResponse<{ data: TaxObligation }>(await fetch(`${API}/admin/system/tax-obligations/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store" }));
  return result.data;
}

export async function getOnboardingInvoice(id: string): Promise<OnboardingInvoiceSnapshot> {
  const result = await readResponse<{ data: OnboardingInvoiceSnapshot }>(await fetch(`${API}/admin/system/tax-obligations/${encodeURIComponent(id)}/invoice`, { credentials: "include", cache: "no-store" }));
  return result.data;
}

export async function recordTaxPayment(id: string, form: TaxPaymentForm): Promise<void> {
  await readResponse(await fetch(`${API}/admin/system/tax-obligations/${encodeURIComponent(id)}/payments`, {
    method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...form, amount: Number(form.amount.replace(/\D/g, "")) }),
  }));
}
