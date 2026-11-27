//===============================================================
//apps\web\app\admin\keuangan\pajak-ppn\utils\tax-ledger.utils.ts
//===============================================================
export function formatTaxMoney(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `Rp ${Math.round(amount).toLocaleString("id-ID")}` : "—";
}

export function formatTaxDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function statusLabel(status: string) {
  if (status === "SETTLED") return "Lunas";
  if (status === "PARTIAL") return "Dibayar sebagian";
  return "Belum disetor";
}
