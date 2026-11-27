import type {
  BillingFilters,
  BillingInvoice,
  BillingInvoiceSnapshot,
  InvoiceSummary,
  SubscriptionFilters,
  BillingSubscription,
  SubscriptionSummary,
} from "../types/subscription-billing.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getBillingInvoices(filters: BillingFilters) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status !== "ALL") params.set("status", filters.status);
  if (filters.sourceType !== "ALL") params.set("source_type", filters.sourceType);
  return readResponse<{ data: BillingInvoice[]; summary: InvoiceSummary }>(
    await fetch(`${API}/admin/system/billing/invoices?${params}`, { credentials: "include", cache: "no-store" }),
  );
}

export async function getBillingInvoice(id: string) {
  const result = await readResponse<{ data: BillingInvoice }>(
    await fetch(`${API}/admin/system/billing/invoices/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store" }),
  );
  return result.data;
}

export async function getBillingInvoiceSnapshot(id: string) {
  const result = await readResponse<{ data: BillingInvoiceSnapshot }>(
    await fetch(`${API}/admin/system/billing/invoices/${encodeURIComponent(id)}/snapshot`, { credentials: "include", cache: "no-store" }),
  );
  return result.data;
}

export async function getBillingSubscriptions(filters: SubscriptionFilters) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status !== "ALL") params.set("status", filters.status);
  if (filters.entityType !== "ALL") params.set("entity_type", filters.entityType);
  return readResponse<{ data: BillingSubscription[]; summary: SubscriptionSummary }>(
    await fetch(`${API}/admin/system/billing/subscriptions?${params}`, { credentials: "include", cache: "no-store" }),
  );
}
