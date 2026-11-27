//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\services\employeeRequestsService.ts
//=======================================================================================
import type { EmployeeRequest, EmployeeRequestsResponse } from "../types/employeeRequest";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function getCompanyEmployeeRequests(): Promise<EmployeeRequest[]> {
  const response = await fetch(`${API}/company-hrd/employee-requests/company`, {
    credentials: "include",
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null) as EmployeeRequestsResponse | null;
  if (!response.ok) {
    throw new Error(typeof payload?.message === "string"
      ? payload.message
      : "Daftar pengajuan karyawan gagal dimuat");
  }

  return Array.isArray(payload?.data) ? payload.data : [];
}
