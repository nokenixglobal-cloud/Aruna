import type { HrDashboardData, HrDashboardSummary } from "../types/hrDashboard";

export function currentPayrollPeriod(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function formatPayrollPeriod(period: string) {
  const [year, month] = period.split("-").map(Number);
  if (!year || !month) return period;
  return new Date(year, month - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function summarizeDashboard(data: HrDashboardData): HrDashboardSummary {
  return {
    totalEmployees: data.employees.filter((employee) => employee.status.toLowerCase() === "approved").length,
    activeEmployees: data.employees.filter((employee) =>
      employee.status.toLowerCase() === "approved" && employee.employment_status.toLowerCase() === "active"
    ).length,
    attendanceDays: data.payroll?.attendance_days ?? 0,
    pendingRequests: data.requests.filter((request) =>
      ["pending", "waiting", "menunggu"].includes(request.approval_status.toLowerCase())
    ).length,
    estimatedGross: data.payroll?.gross_total ?? 0,
  };
}
