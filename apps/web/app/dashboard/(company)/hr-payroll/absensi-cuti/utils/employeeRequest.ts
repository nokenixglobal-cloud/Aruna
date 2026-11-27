//=================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\utils\employeeRequest.ts
//=================================================================================
import type { EmployeeRequest } from "../types/employeeRequest";

export type RequestStatusFilter = "all" | "pending" | "approved" | "rejected";

export function normalizeRequestStatus(status?: string | null): RequestStatusFilter | "other" {
  const normalized = String(status ?? "pending").toLowerCase();
  if (["pending", "waiting", "menunggu"].includes(normalized)) return "pending";
  if (["approved", "approve", "disetujui"].includes(normalized)) return "approved";
  if (["rejected", "reject", "ditolak"].includes(normalized)) return "rejected";
  return "other";
}

export function getRequestTypeLabel(type: EmployeeRequest["request_type"]) {
  switch (String(type).toUpperCase()) {
    case "CUTI": return "Cuti";
    case "IZIN": return "Izin";
    case "OVERTIME": return "Lembur";
    default: return String(type || "Pengajuan");
  }
}

export function formatRequestDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function getRequestSummary(rows: EmployeeRequest[]) {
  return rows.reduce((summary, row) => {
    const status = normalizeRequestStatus(row.approval_status);
    summary.total += 1;
    if (status === "pending") summary.pending += 1;
    if (status === "approved") summary.approved += 1;
    if (status === "rejected") summary.rejected += 1;
    return summary;
  }, { total: 0, pending: 0, approved: 0, rejected: 0 });
}
