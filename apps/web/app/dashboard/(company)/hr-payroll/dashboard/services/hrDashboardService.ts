import type {
  HrDashboardContractSummary,
  HrDashboardEmployee,
  HrDashboardMutation,
  HrDashboardPayrollSummary,
  HrDashboardRequest,
} from "../types/hrDashboard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || "Data dashboard HR gagal dimuat.");
  }
  return payload as T;
}

function rowsFrom(payload: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(payload)) return payload as Array<Record<string, unknown>>;
  if (payload && typeof payload === "object" && Array.isArray((payload as { data?: unknown }).data)) {
    return (payload as { data: Array<Record<string, unknown>> }).data;
  }
  return [];
}

function numeric(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function fetchDashboardEmployees(): Promise<HrDashboardEmployee[]> {
  const payload = await getJson<unknown>("/company-hrd/manpower");
  return rowsFrom(payload).map((row) => ({
    id: String(row.id ?? ""),
    nama: String(row.nama ?? "Tanpa nama"),
    status: String(row.status ?? ""),
    employment_status: String(row.employment_status ?? "inactive"),
  }));
}

export async function fetchDashboardRequests(): Promise<HrDashboardRequest[]> {
  const payload = await getJson<unknown>("/company-hrd/employee-requests/company");
  return rowsFrom(payload).map((row) => ({
    id: String(row.id ?? ""),
    request_type: String(row.request_type ?? ""),
    request_date: String(row.request_date ?? ""),
    approval_status: String(row.approval_status ?? "pending"),
  }));
}

export async function fetchDashboardMutations(): Promise<HrDashboardMutation[]> {
  const payload = await getJson<unknown>("/company-hrd/mutasi");
  return rowsFrom(payload).map((row) => ({
    id: String(row.id ?? ""),
    status: String(row.status ?? ""),
    created_at: String(row.created_at ?? ""),
  }));
}

export async function fetchDashboardPayroll(period: string): Promise<HrDashboardPayrollSummary> {
  const payload = await getJson<{ data?: { summary?: Record<string, unknown>; employees?: Array<Record<string, unknown>> } }>(
    `/company-hrd/payroll/preview?period=${encodeURIComponent(period)}`,
  );
  const summary = payload?.data?.summary ?? {};
  return {
    employee_count: numeric(summary.employee_count),
    ready_count: numeric(summary.ready_count),
    attendance_days: numeric(summary.attendance_days),
    gross_total: numeric(summary.gross_total),
    employees: Array.isArray(payload?.data?.employees) ? payload.data.employees.map((row) => ({
      manpower_id: String(row.manpower_id ?? ""),
      employee_name: String(row.employee_name ?? "Karyawan"),
      placement_name: String(row.placement_name ?? "Belum ditempatkan"),
      attendance_days: numeric(row.attendance_days),
      approved_overtime_minutes: numeric(row.approved_overtime_minutes),
      gross_amount: numeric(row.gross_amount),
    })) : [],
  };
}

export async function fetchDashboardContracts(): Promise<HrDashboardContractSummary> {
  const payload = await getJson<{ data?: Array<Record<string, unknown>>; summary?: Record<string, unknown> }>("/company-hrd/contracts");
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  const countStatus = (status: string) => rows.filter((row) => String(row.display_status ?? row.status ?? "").toLowerCase() === status).length;
  return {
    total: numeric(payload?.summary?.total ?? rows.length),
    active: rows.length ? countStatus("active") : numeric(payload?.summary?.active),
    scheduled: rows.length ? countStatus("scheduled") : 0,
    expiring: numeric(payload?.summary?.expiring),
    expired: rows.length ? countStatus("expired") : numeric(payload?.summary?.expired),
    drafts: rows.length ? countStatus("draft") : numeric(payload?.summary?.drafts),
    terminated: rows.length ? countStatus("terminated") : 0,
  };
}
