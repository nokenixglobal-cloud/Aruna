export function formatBillingMoney(value: unknown) {
  const amount = Number(value ?? 0);
  return `Rp ${Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString("id-ID")}`;
}

export function formatBillingNumber(value: unknown) {
  const amount = Number(value ?? 0);
  return Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString("id-ID");
}

export function formatBillingDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function billingCycleLabel(value?: string | null) {
  const cycle = String(value ?? "").toUpperCase();
  if (cycle === "MONTHLY" || cycle === "MONTH" || cycle === "BULANAN") return "Bulanan";
  if (cycle === "YEARLY" || cycle === "YEAR" || cycle === "TAHUNAN") return "Tahunan";
  return "Belum tercatat";
}

export function invoiceSourceLabel(value?: string | null) {
  const source = String(value ?? "").toUpperCase();
  if (source === "TENANT_ONBOARDING") return "Onboarding Tenant";
  if (source === "COMPANY_ONBOARDING") return "Onboarding Company";
  if (source === "COMPANY_RENEWAL") return "Perpanjangan Company";
  if (source === "UNIT_RENEWAL") return "Perpanjangan Unit Usaha";
  if (source === "TENANT_RENEWAL") return "Perpanjangan Tenant";
  if (source === "ADDON_RENEWAL") return "Perpanjangan Add-on";
  return "Tagihan Sistem";
}

export function invoiceStatusLabel(value?: string | null) {
  const labels: Record<string, string> = {
    PAID: "Lunas", UNPAID: "Menunggu Pembayaran", OVERDUE: "Jatuh Tempo",
    FAILED: "Gagal", CANCELLED: "Dibatalkan",
  };
  return labels[String(value ?? "").toUpperCase()] || "Belum tercatat";
}

export function subscriptionStatusLabel(value?: string | null) {
  const labels: Record<string, string> = {
    ACTIVE: "Aktif", INACTIVE: "Tidak Aktif", DUE_SOON: "Segera Jatuh Tempo",
    OVERDUE: "Jatuh Tempo", UNBILLED: "Belum Ditagihkan",
  };
  return labels[String(value ?? "").toUpperCase()] || "Belum tercatat";
}

export function subscriptionTypeLabel(value?: string | null) {
  const labels: Record<string, string> = { COMPANY: "Company", UNIT: "Unit Usaha", TENANT: "Tenant", ADDON: "Add-on" };
  return labels[String(value ?? "").toUpperCase()] || "Langganan";
}
